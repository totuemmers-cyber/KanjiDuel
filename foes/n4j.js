/* Kanji Duel — two more N4 enemies on the bridge in the rain: Samebito the shark man who weeps rubies, Yakusha the kabuki hero */
"use strict";
{
  const lerp = (a, b, e) => a + (b - a) * e;
  const toward = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
  /* Both fall on their faces, not on their backs: the engine's tilt is taken out again, and the pose "fall" is given
     in the ground's own frame. drag = how far the feet slide away behind (the engine's shadow stays under the middle). */
  const prone = (f, c, S, drag) => {
    const k = fallen(f, S.r);
    if (f.state !== "defeat") return { S, k };
    const r = { ...S.r, tilt: 0, lift: Math.min(0, S.r.lift + 10 * k) }, l = S.B.spine;
    c.rotate(-S.r.tilt); c.translate(0, r.lift - S.r.lift);
    r.fx -= drag * k; r.bx -= drag * k;
    const spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x], h = spine(2, l + S.B.neck);
    return { S: { ...S, r, spine, neck: spine(0, l), head: [h[0] + Math.sin(r.head) * 8, h[1]] }, k };
  };
  /* n points along a smooth curve through P */
  const spline = (P, n) => Array.from({ length: n }, (_, k) => {
    const u = k / (n - 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), t = u - i, a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
    return [0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t));
  });
  const beside = (pts, ws, k) => pts.map((p, j) => {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - (b[1] - a[1]) / d * ws[j] * k, p[1] + (b[0] - a[0]) / d * ws[j] * k];
  });
  const stripe = (pts, ws, k0, k1) => { const A = beside(pts, ws, k0), B = beside(pts, ws, k1).reverse(); return [A[0], ...soft(A), B[0], ...soft(B)]; };
  /* trail of a swung weapon: from its place at the dash to where it is now, in bands of the given colours */
  const trail = (f, c, S, len, wide, cols, from = 0.2, to = 0.42) => {
    if (f.state !== "attack" || f.t < from || f.t > to || calm()) return;
    const r = S.r, sh = S.spine(6, S.B.spine - 7), tip = [r.wx + Math.cos(r.wa) * len, r.wy + Math.sin(r.wa) * len], R = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]);
    const a1 = Math.atan2(tip[1] - sh[1], tip[0] - sh[0]), b0 = Math.max(-2.5, a1 - 2.5), a0 = lerp(b0, a1, clamp((f.t - 0.25) / (to - 0.25), 0, 1)), n = 22;
    const row = (k) => Array.from({ length: n + 1 }, (_, i) => { const e = i / n, a = lerp(a0, a1, e), q = R - wide * k * Math.sin(e * 2.3); return [sh[0] + Math.cos(a) * q, sh[1] + Math.sin(a) * q]; });
    cols.forEach(([k0, k1, col]) => f.flat(c, [...row(k0), ...row(k1).reverse()], col));
  };
  /* a drop of water flying along a */
  const drop = (f, c, x, y, a, s, col = "#dff6ff") => f.at(c, x, y, a, () => f.shape(c, [[-s * 2.2, 0], [-s * 0.4, -s * 1.1, s * 0.6, -s * 0.8], [s * 1.5, 0, s * 0.6, s * 0.8], [-s * 0.4, s * 1.1, -s * 2.2, 0]], col, 2.4));
  const TOSS = [[-1.5, 74, 3.4], [-1.95, 96, 2.8], [-2.35, 70, 3.8], [-1.15, 88, 2.6], [-0.7, 64, 3.2], [-2.8, 60, 2.6], [-1.7, 120, 2.2], [-0.25, 74, 2.4]];     // angle, speed, size

  /* ===== Samebito: banished from the Dragon Palace; his tears turn into rubies and pearls ===== */
  const gem = (f, c, x, y, s, a = 0) => f.at(c, x, y, a, () => {
    f.shape(c, [[0, -s * 1.5], [s, -s * 0.2], [s * 0.6, s], [-s * 0.6, s], [-s, -s * 0.2]], "#e0203c", 2.4);
    f.flat(c, [[0, -s * 1.4], [s * 0.3, -s * 0.1], [0, s], [-s * 0.6, s], [-s, -s * 0.2]], "#ff6f7c"); f.flat(c, [[-s * 0.1, -s * 0.9], [-s * 0.1, -s * 0.2], [-s * 0.6, -s * 0.2]], "#fff0ee");
  });
  const pearl = (f, c, x, y, s) => { f.ball(c, x, y, s, "#f3ecf2", 2.2); dot(f, c, x - s * 0.3, y - s * 0.3, s * 0.36, "#ffffff"); };
  /* webbed hand, open, pointing along a */
  const webbed = (f, c, x, y, a, col, k = 1) => f.at(c, x, y, a, () => {
    c.scale(1, k);
    const F = [-1.0, -0.4, 0.2, 0.85], tip = (q, d) => [2 + Math.cos(q) * d, Math.sin(q) * d], o = [[-7, -6]];
    F.forEach((q, i) => { o.push(tip(q - 0.13, 13), [...tip(q - 0.06, 19), ...tip(q, 20)], tip(q + 0.13, 13)); if (i < 3) o.push([...tip(q + 0.3, 10), ...tip(F[i + 1] - 0.13, 13)]); });
    f.shape(c, [...o, [-7, 6]], col, 3.6);
    for (const q of F) { f.line(c, [tip(q, 6), tip(q, 14)], tint(col, -0.55), 1.6); f.line(c, [tip(q, 15.6), tip(q, 20)], "#f2f3e6", 2.6); }
  });

  /* a ship's anchor, held by the shaft at x, y */
  const anchor = (f, c, x, y, a) => {
    const sn = Math.sin(a), cs = Math.cos(a), still = calm();
    f.at(c, x, y, a, () => {
      c.scale(0.88, f.holds() ? 0.88 : 0.42);                      // lost, it lies flat
      const iron = "#8b97b0", dark = "#464f69", rope = "#d8b878", sway = still ? 0 : Math.sin(f.clock * 2.2) * 4, D = (n, m) => [-27 + sn * n + cs * m, cs * n - sn * m];
      const hang = f.holds() ? [[-27, 0], [...D(16, 12), ...D(30, 5)], [...D(42, 0), ...D(48, 9 + sway)]] : [[-27, 0], [-44, 16, -56, 14], [-70, 12, -78, 22]];
      f.path(c, hang, true); c.strokeStyle = f.mode === "ink" ? INK : f.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 7.4; c.stroke(); f.line(c, hang, rope, 3.8);
      if (f.mode === "ink") { c.beginPath(); c.arc(-27, 0, 6.6, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = iron; c.lineWidth = 3; c.stroke(); }
      f.shape(c, [[-21, -4], [74, -5.6], [74, 5.6], [-21, 4]], f.cel(0, -5, 0, 5, iron, dark, 0.5), 4);
      f.shape(c, [[-17, -25], [-9, -25], [-8, 0], [-9, 25], [-17, 25], [-18, 0]], f.cel(-18, 0, -8, 0, "#6b3f22", "#a8703a", 0.4), 3.8);
      for (const s of [-1, 1]) f.line(c, [[-17, s * 17], [-9, s * 17]], "#d8b878", 3);
      f.shape(c, [[54, -38], [82, -30, 88, 0], [82, 30, 54, 38], [60, 28], [72, 20, 73, 0], [72, -20, 60, -28]], f.cel(0, -36, 0, 36, iron, dark, 0.5), 4);
      for (const s of [-1, 1]) { f.shape(c, [[42, s * 46], [66, s * 42], [59, s * 22], [52, s * 30]], s < 0 ? "#b5c0d4" : iron, 3.8); f.line(c, [[48, s * 43], [60, s * 35]], dark, 2); }
      for (const [u, v, s] of [[68, -1, 2.4], [62, 2, 1.8], [78, -12, 2.2], [76, 15, 2]]) { dot(f, c, u, v, s + 1, INK); dot(f, c, u, v, s, "#e8e4d4"); }
      f.shape(c, [[38, -6], [44, -6], [48, 6], [47, 14 + sway * 0.4, 51, 20 + sway], [42, 16, 42, 7]], "#3fa06a", 2.8);       // weed from the river bed
    });
  };

  defineFoe({
    id: "samebito", level: "n4", temper: "heavy", name: "鮫人", sub: "SAMEBITO · THE SHARK MAN", call: "HIM", size: 1.14,
    intro: "Banished from the Dragon Palace, he lodges under the bridge. His tears turn into rubies. One look at your handwriting, and he is rich.",
    colors: { foe: "#2fd0b5", deep: "#0f5660", glow: "#c8fff0", slab: "#143a60", under: "#200f1c", name: "#f0fff6" },
    palette: { robe: "#d79f3c", trim: "#e6ece0", skin: "#3565a6", helm: "#8c2b48", crest: "#3ff0b8", cloth: "#b8283a" },
    crest: [
      { fill: "#5b86c6", stroke: "#160f1c", "stroke-width": "4", d: "M30 16Q36-14 68-24 60-6 70 18Z" },
      { fill: "#3f74bd", stroke: "#160f1c", "stroke-width": "4", d: "M50 4Q72 6 84 26 98 44 98 62L84 84 50 98 16 84 2 62Q2 44 16 26 28 6 50 4Z" },
      { fill: "#1f3e70", d: "M50 6Q71 8 82 27 96 45 96 62L83 82 50 96Z", opacity: ".6" },
      { fill: "#e6ece0", d: "M50 42Q68 44 80 58L95 64 83 82 50 96 17 82 5 64 20 58Q32 44 50 42Z" },
      { fill: "#160f1c", d: "M14 82Q20 54 50 53 80 54 86 82 70 76 50 76 30 76 14 82Z" },
      { fill: "#8c1a2e", d: "M26 75Q34 64 50 64 66 64 74 75 62 73 50 73 38 73 26 75Z" },
      { fill: "#fffdf0", d: "M23 68 30 60 33 71ZM33 59 42 56 40 69ZM43 56H57L50 70ZM67 59 58 56 60 69ZM77 68 70 60 67 71Z" },
      { fill: "#160f1c", d: "M11 45Q18 25 43 24L45 35Q38 52 23 52ZM89 45Q82 25 57 24L55 35Q62 52 77 52Z" },
      { fill: "#3ff0b8", d: "M17 44Q24 31 40 29 40 43 26 47ZM83 44Q76 31 60 29 60 43 74 47Z" },
      { fill: "#160f1c", d: "M28 32Q35 38 30 46 24 40 28 32ZM72 32Q65 38 70 46 76 40 72 32ZM42 46 47 49 41 51ZM58 46 53 49 59 51Z" },
      { fill: "#f0304a", stroke: "#160f1c", "stroke-width": "3.4", d: "M17 50 27 63 22 75H12L7 63Z" },
      { fill: "#ffb3b8", d: "M17 55 18 63H11Z" },
    ],
    build: { leg: [26, 27], arm: [34, 34], spine: 58, neck: 14, chains: [], gap: 160, size: 1, hop: 30 },
    // fall: in the ground's frame, on his belly
    poses: {
      idle:   pose(-12, -50, 0.2, 0.02, 66, -72, 1.52, 24, 0, -36, 0, 62, -90),
      coil:   pose(-24, -40, -0.2, 0.1, -20, -146, -2.55, 28, 0, -48, 0, 46, -80),
      dash:   pose(10, -54, 0.28, -0.1, 6, -164, -2.2, 46, -24, -40, -16, -50, -92),
      strike: pose(14, -42, 0.48, -0.32, 95, -78, 0.04, 56, 0, -56, 0, -46, -92),
      follow: pose(16, -36, 0.68, -0.4, 92, -56, 0.34, 56, 0, -58, 0, -48, -80),
      hit:    pose(-18, -47, -0.4, -0.3, 26, -110, -1.15, 28, -6, -42, 0, -58, -104),
      win:    pose(-6, -55, 0.02, -0.12, 76, -100, -1.02, 26, 0, -36, 0, 37, -58),
      fall:   pose(-70, -35, 1.5, -0.42, -48, -12, 0, 22, -8, 14, -6, 18, -24),
    },
    draw(c, S0) {
      c.save();
      const { S, k: down } = prone(this, c, S0, 146), { r, P, B } = S, skin = P.skin, dim = hexTint(skin, -0.42), pale = P.trim, wet = "#a9b9c4", gold = P.robe, gdim = hexTint(gold, -0.42), wine = P.helm;
      const still = calm(), now = still ? 0 : this.clock, holds = this.holds(), hurt = this.state === "hit" || !holds, won = this.state === "win", att = this.state === "attack", t = this.t, idle = this.state === "idle";
      trail(this, c, S, 90, 40, [[0, 1, "#2f7fc0"], [0.05, 0.62, "#8fdcf2"], [0.1, 0.3, "#f4ffff"]]);
      const behind = holds && Math.cos(r.wa) < -0.2;               // over the shoulder the anchor passes behind him
      if (behind) this.weapon(c, r.wx, r.wy, r.wa);
      if (!holds) { const u = clamp(t / 0.62, 0, 1); anchor(this, c, lerp(20, 26, u), lerp(-84, -20, u * u) - Math.sin(u * Math.PI) * 50, 0.03 - (1 - u) * 6.6); }        // it lands behind him
      // thick tail with the crescent fin
      const flick = Math.sin(now * 1.6) * 5, hx = r.hx, lift = att ? -10 : 0;
      const tail = spline([[hx - 6, r.hy + 2], [hx - 32, lerp(-28, -30, down)], [hx - 62, lerp(-15 + lift * 0.4, -24, down)], [hx - 88, lerp(-22 + lift + flick * 0.4, -13, down)], [hx - 106, lerp(-46 + lift + flick, -11, down)]], 11), fat = [21, 20, 18, 16, 14, 12, 10, 8.4, 7, 6, 5.4];
      const e = tail[10], q = tail[8];
      this.at(c, e[0], e[1], Math.atan2(e[1] - q[1], e[0] - q[0]), () => {
        c.scale(1, lerp(1, 0.55, down));
        this.shape(c, [[-6, 5], [6, 12, 20, 34], [27, 18, 14, 2], [17, -8, 16, -22], [2, -18, -6, -5]], this.cel(0, 30, 6, -20, skin, dim, 0.5));
        this.line(c, [[4, 6], [11, 14, 17, 26]], dim, 2); this.line(c, [[5, -4], [9, -9, 12, -16]], tint(skin, -0.62), 2);
      });
      this.shape(c, stripe(tail, fat, 1, -1), dim, 4); this.flat(c, stripe(tail, fat, 0.98, 0.3), skin); this.flat(c, stripe(tail, fat, -0.5, -0.92), wet);
      const low = { ...S, B: { ...B, spine: B.spine - 12 } };         // the shoulders sit low, the head needs the room
      const arm = (sx, to, w, col, sleeve) => {
        const a = this.arm(c, low, sx, to, w + 3, w, col, col, 1);
        this.at(c, a.el[0], a.el[1], Math.atan2(a.h[1] - a.el[1], a.h[0] - a.el[0]), () => {      // the fin on the forearm
          this.shape(c, [[21, w * 0.8], [12, w + 8, -9, w + 15], [-3, w + 6, 1, w * 0.9]], col, 3.6); this.line(c, [[14, w + 1], [6, w + 6, -2, w + 10]], tint(skin, -0.62), 1.7);
          this.line(c, [[4, -w * 0.45], [24, -w * 0.4]], hexTint(col, 0.25), 2.4);
        });
        this.limb(c, a.sh, toward(a.sh, a.el, 0.4), w + 4.6, w + 4, sleeve, 1.05);
        this.at(c, a.sh[0], a.sh[1], Math.atan2(a.el[1] - a.sh[1], a.el[0] - a.sh[0]), () => this.shape(c, [[8, -w - 5], [20, -w - 4], [15, -w * 0.6], [23, -4], [17, 1], [22, 6], [15, w * 0.8], [19, w + 4], [8, w + 5], [11, 0, 8, -w - 5]], hexTint(sleeve, 0.28), 3));      // torn end of the sleeve
        return a;
      };
      const far = arm(-15, [r.ox, r.oy], 8.6, dim, gdim);
      if (!idle && !won) webbed(this, c, far.h[0], far.h[1], Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]), dim);
      const leg = (fx, fy, side, col) => {
        fy -= Math.max(0, 22 * Math.sin(down * 2.62) + 8 * Math.cos(down * 2.62) - 8);      // toes stay above the planks while he topples
        const h = [r.hx + side * 9, r.hy], kn = joint(h[0], h[1], fx - 2, fy - 8, B.leg[0], B.leg[1], -1), s = toward(kn, [fx - 2, fy - 8], 0.22), w = side > 0 ? wine : hexTint(wine, -0.42);
        this.limb(c, kn, [fx - 2, fy - 8], 9.5, 7, col, 1.2);
        this.at(c, fx - 2, fy - 8, down * 2.62, () => {            // webbed foot
          this.shape(c, [[-7, -4], [-9, 8], [22, 8], [17, 3], [18, -1], [9, -4], [4, -8, -7, -4]], col, 3.8);
          for (const x of [10, 16, 22]) this.flat(c, [[x - 3, 2.6], [x + 2.4, 8.4], [x - 3.4, 8.4]], "#f2f3e6");
        });
        this.limb(c, h, s, 17, 13, w, 1.36);
        this.line(c, [[h[0] + 4, h[1] + 8], [kn[0] + 7, kn[1] - 3, s[0] + 5, s[1]]], tint(wine, -0.6), 1.9); this.line(c, [[h[0] - 5, h[1] + 9], [kn[0] - 4, kn[1], s[0] - 4, s[1]]], tint(wine, -0.6), 1.9);
        this.at(c, s[0], s[1], Math.atan2(fy - 8 - kn[1], fx - 2 - kn[0]) - Math.PI / 2, () => this.shape(c, [[-13.5, -2], [13.5, -2], [11, 2], [13, 7], [7, 4], [2, 8], [-3, 4], [-8, 8], [-13, 5]], side > 0 ? gold : gdim, 3.2));
      };
      leg(r.bx, r.by, -1, dim); leg(r.fx, r.fy, 1, skin);
      const sail = still ? 0 : Math.sin(now * 2.4) * 1.6 + (att && t > 0.12 && t < 0.5 ? 7 : 0);
      this.at(c, r.hx, r.hy, r.torso, () => {
        // barrel of a body, blue behind and pale in front
        this.shape(c, [[-20, 6], [-40, -22, -36, -48], [-24, -72, 4, -70], [36, -64, 36, -38], [35, -12, 22, 6], [0, 11, -20, 6]], this.cel(-36, 0, 36, 0, dim, skin, 0.4));
        this.flat(c, [[8, -66], [33, -58, 34, -38], [33, -12, 21, 4.4], [6, 8], [12, -14, 7, -34], [5, -52, 8, -66]], pale); this.flat(c, [[33.6, -30], [31, -8, 21, 4.4], [6, 8], [8, 2], [24, -2, 33.6, -30]], wet);
        this.line(c, [[12, -37], [22, -32, 33, -38]], "#8296a6", 2.2); this.line(c, [[13, -23], [21, -20, 30, -24]], "#8296a6", 1.8);
        // what is left of the court jacket
        this.shape(c, [[-8, -73], [8, -68], [11, -42, 9, 2], [4, 11 + sail * 0.3], [0, 3], [-6, 14 + sail * 0.4], [-13, 5], [-20, 17], [-25 - sail * 0.5, 6], [-34 - sail, 13], [-37 - sail * 0.6, -4], [-45, -26, -40, -48], [-31, -70, -8, -73]], this.cel(-42, 0, 10, 0, gdim, gold, 0.42), 4);
        for (const [x, y] of [[-13, -44], [-25, -31], [-9, -27], [-21, -12], [-31, -50], [-6, -10]]) if (this.mode === "ink") for (const s of [7, 3.4]) { c.beginPath(); c.arc(x, y, s, Math.PI, 0); c.strokeStyle = x < -20 ? "#c08a34" : "#ffe3a0"; c.lineWidth = 1.7; c.stroke(); }     // waves of the palace
        this.flat(c, [[1, -70], [7, -67], [9.8, -42, 8, 1], [3.6, 8], [4, -30, 1, -70]], P.cloth);
        if (down < 0.5) this.shape(c, [[30, -63], [37, -56], [41, -34, 35, -8], [31, -14], [35, -36, 30, -63]], gdim, 3.4);
        this.shape(c, [[-35, -12], [0, -4, 34, -11], [33, -2], [0, 5, -34, -3]], this.cel(-30, 0, 34, 0, tint(P.cloth, -0.4), P.cloth, 0.42), 3.6);
        for (const x of [-22, -12, 0, 13, 24]) this.line(c, [[x, -7.4], [x + 4, 0]], tint(P.cloth, -0.6), 1.8);
        // the fin has torn its own way through the cloth
        this.shape(c, [[-22, -66], [-44, -74, -68, -96], [-66, -70, -56, -56], [-46, -42, -44, -24], [-34, -40, -22, -66]], this.cel(-60, -60, -26, -74, dim, skin, 0.46));
        for (const l of [[[-35, -56], [-48, -66, -60, -84]], [[-38, -46], [-48, -54, -56, -64]]]) this.line(c, l, tint(skin, -0.62), 1.9);
        this.shape(c, [[-20, -70], [-25, -62], [-23, -56], [-31, -54], [-29, -46], [-37, -43], [-35, -36], [-43, -32], [-42, -20], [-35, -26], [-32, -38], [-26, -46], [-19, -56]], hexTint(gold, 0.3), 2.6);
      });
      this.at(c, r.hx, r.hy, r.torso, () => {                      // his own tears on a string
        this.line(c, [[-16, -62], [-4, -18, 14, -19], [31, -22, 34, -58]], INK, 3.4);
        [[-9, -44], [-4, -33], [3, -25], [13, -21], [23, -25], [30, -35]].forEach(([x, y], i) => (i % 2 ? gem(this, c, x, y + 1, i === 3 ? 6.4 : 5) : pearl(this, c, x, y, 3.8)));
      });
      const raised = holds && r.wy < -124, front = () => {
        if (holds && !behind) this.weapon(c, r.wx, r.wy, r.wa);
        const near = arm(9, [r.wx, r.wy], 10, skin, gold);
        if (holds) { this.ball(c, near.h[0], near.h[1], 9.6, skin); this.at(c, near.h[0], near.h[1], r.wa, () => { for (const x of [-4.4, 0.4, 5.2]) this.line(c, [[x, -5], [x + 0.6, 6]], tint(skin, -0.62), 1.9); }); }
        else webbed(this, c, near.h[0], near.h[1], lerp(-1, 2.9, down), skin, lerp(1, 0.55, down));
      };
      if (raised) front();                                         // the lifted arm is behind the head
      const bite = hurt ? 0.5 : att && t > 0.1 && t < 0.5 ? 1 : won ? 0.42 : 0.1 + (still ? 0 : Math.max(0, Math.sin(now * 1.3)) * 0.08), blink = idle && !still && now % 3.7 < 0.13;
      this.at(c, lerp(S.head[0] + 4, 12, down), lerp(S.head[1] - 1, -35, down), r.torso * 0.3 + r.head, () => {
        const deep = tint(skin, -0.62), jaw = (draw) => this.at(c, -4, 15, bite * 0.34, draw);
        // lower jaw, mouth, two rows of teeth
        jaw(() => this.shape(c, [[-20, -8], [-20, 10, 0, 16], [26, 20, 43, 5], [46, -2, 40, -5], [10, -10, -20, -8]], this.cel(0, 0, 0, 18, pale, wet, 0.5)));
        this.shape(c, [[-3, 18], [6, -4, 47, -3], [47, 5 + bite * 6, 38, 7 + bite * 15], [26, 9 + bite * 14, 12, 16 + bite * 7], [4, 19, -3, 18]], "#7c1628", 3);
        if (bite > 0.4) this.flat(c, [[8, 15], [22, 3, 37, 9 + bite * 9], [26, 10 + bite * 13, 12, 16 + bite * 6]], "#e0566a");
        jaw(() => { for (const x of [11, 19, 27, 35]) this.shape(c, [[x - 4, 0 - x * 0.06], [x + 0.6, -10 - bite * 2], [x + 4, -0.6 - x * 0.06]], "#fffdf0", 2.2); this.line(c, [[4, 3], [22, 1, 41, -3]], INK, 2.4); this.flat(c, [[5, 3.6], [22, 2.4, 41, -1], [40, 5, 24, 9], [10, 9, 5, 3.6]], pale); });
        for (const [x, y] of [[8, 10], [15, 6.4], [23, 4], [31, 3], [39, 3], [46, 3.4]]) this.shape(c, [[x - 4, y - 5], [x + 4, y - 5], [x + 0.8, y + 6.4]], "#fffdf0", 2.2);
        // wedge of a skull; the far brow stands out over the edge
        this.shape(c, [[-30, 22], [-42, 0, -32, -18], [-18, -39, 8, -36], [18, -35, 24, -31], [32, -34, 38, -27], [40, -23, 46, -20], [60, -14, 65, -6], [66, 1, 56, 3], [36, 0, 22, 4], [8, 8, 2, 20], [-12, 28, -30, 22]], this.cel(-34, 6, 22, -18, dim, skin, 0.34));
        this.flat(c, [[-6, -34.4], [8, -35, 17, -31.4], [24, -27, 30, -23], [14, -28, -6, -34.4]], hexTint(skin, 0.3));
        this.flat(c, [[64, -3], [64, 0.6, 56, 1.6], [36, -1.6, 21, 2.6], [7, 6, 1, 18.6], [-8, 22, -14, 21], [-12, 10, 0, 5], [18, -3, 40, -5], [54, -5, 64, -3]], pale);
        for (const [x, y] of [[-15, 1], [-22, 0], [-29, -2]]) { this.line(c, [[x, y - 8], [x - 6, y + 3, x + 1, y + 14]], INK, 3.6); this.line(c, [[x + 1.4, y - 5], [x - 3.6, y + 3, x + 2, y + 11]], "#c23a52", 1.5); }      // gills
        this.line(c, [[24, -20], [40, -16, 55, -9]], deep, 2);         // ridge of the nose, between the eyes
        this.flat(c, [[50, -8.6], [55, -8, 54, -4.6], [51, -5, 50, -8.6]], INK); this.flat(c, [[59, -8.4], [63, -7, 61.6, -4.8], [59.4, -6, 59, -8.4]], INK);
        for (const [x, y] of [[40, -10], [46, -8], [41, -6.4], [35, -8]]) dot(this, c, x, y, 1, deep);
        // eyes like lamps, brows like an apology
        if (hurt) { cross(this, c, 7, -11, 5.6, INK, 3.6); cross(this, c, 33, -21, 4, INK, 3.2); }
        else if (won || blink) { this.line(c, [[-3, -7], [7, -19, 16, -9]], INK, 3.6); this.line(c, [[28, -18], [34, -27, 38, -19]], INK, 3.2); }
        else {
          if (this.mode === "ink") for (const [w, al] of [[19, 0.13], [14, 0.2]]) { c.globalAlpha = this.alpha * al; dot(this, c, 7, -11, w, P.crest); dot(this, c, 33.4, -20.6, w * 0.66, P.crest); c.globalAlpha = this.alpha; }
          const eye = (x, y, s, sx) => this.at(c, x, y, 0, () => { c.scale(s * sx, s); dot(this, c, 0, 0, 10.6, INK); dot(this, c, 0, 0, 8.4, "#12a884"); dot(this, c, 0.6, 0.8, 6.8, P.crest); dot(this, c, 1.2, 1.8, 4.2, "#d6fff0"); this.flat(c, [[2, -6], [4.6, 1, 2, 7], [-0.6, 1, 2, -6]], INK); });
          eye(7, -11, 1, 1); eye(33.4, -20.6, 0.68, 0.82);
          this.flat(c, [[-6, -12], [2, -19, 17, -20], [14, -25, 2, -25], [-6, -22, -6, -12]], skin); this.line(c, [[-6, -10], [3, -18.6, 17, -20]], INK, 3.4);
          this.flat(c, [[26, -26], [34, -26, 40, -20], [40, -27, 34, -30], [28, -30, 26, -26]], skin); this.line(c, [[26.6, -27], [34, -26, 39.6, -19]], INK, 3);
        }
        this.line(c, [[-6, -19], [2, -29, 16, -29]], deep, 3); if (!hurt) this.line(c, [[-2, 3], [6, 5, 13, 1]], deep, 2);
        // a tear grows, and is a ruby before it falls
        if (idle) { const g = still ? 1 : clamp((now * 0.42 % 1) / 0.5, 0, 1); if (still || now * 0.42 % 1 < 0.55) gem(this, c, 1, 1 + g * 1.5, 1.6 + g * 3.2); } else if (!hurt) gem(this, c, 1, 2.5, 4.4);
      });
      if (!raised) front();
      if (holds) {
        if (won) {                                                 // today's earnings
          webbed(this, c, far.h[0], far.h[1], 0.06, dim, 0.7);
          for (const [x, y, s] of [[2, -8, 4], [10, -8, 3.8], [6, -14, 4]]) gem(this, c, far.h[0] + x, far.h[1] + y, s, x * 0.09); pearl(this, c, far.h[0] - 4, far.h[1] - 7, 3);
          if (won && !still) for (let i = 0; i < 3; i++) { const v = (now * 0.9 + i / 3) % 1; gem(this, c, S.head[0] + 6 + v * 30 + i * 3, S.head[1] - 6 - Math.sin(v * 3.1) * 14 + v * v * 96, 3.6 * Math.min(1, (1 - v) * 5), v * 5 + i); }
        }
      }
      if (idle) {                                                  // both hands on it like a gentleman on his cane; the ruby drops on the others
        this.ball(c, far.h[0], far.h[1], 8.6, dim); for (const x of [-3.6, 1, 5]) this.line(c, [[far.h[0] + x, far.h[1] - 4], [far.h[0] + x, far.h[1] + 4]], tint(skin, -0.7), 1.8);
        for (const [x, y, s, a] of [[-13, -4, 4, 0.5], [-4, -4.4, 4.6, -0.2], [5, -4, 3.8, 1], [-8, -11, 4, 0.2]]) gem(this, c, x, y, s, a); pearl(this, c, 1, -10, 3);
        const u = now * 0.42 % 1; if (!still && u >= 0.55 && u < 0.74) { const v = (u - 0.55) / 0.19; gem(this, c, lerp(S.head[0] + 5, -1, v), lerp(S.head[1] + 4, -18, v * v), 4.8, v * 3); }
      }
      // the last of the jewels run over the planks
      if (down > 0.5) for (const [x, y, s, w] of [[23, -4, 4.4, 0], [33, -3.6, 3.6, 1], [86, -4, 4, 2], [4, -4, 3.8, 3]]) { const g = clamp((t - 0.72 - w * 0.05) * 9, 0, 1); if (g > 0) { gem(this, c, x, y - (1 - g) * 18, s * g, w); } }
      if (att && !still && t > 0.225 && t < 0.56) {
        const u = t - 0.15; for (const [a, v, s] of TOSS) { const vx = Math.cos(a + 0.2) * v * 4.4, vy = Math.sin(a + 0.2) * v * 3.6, y = -78 + vy * u + 640 * u * u; if (y < 0) drop(this, c, 158 + vx * u, y, Math.atan2(vy + 1280 * u, vx), s * 1.3 * (1 - u * 1.5)); }
      }
      c.restore();
    },
    /* it stands on the planks and never in them */
    weapon(c, x, y, a) { if (this.holds()) anchor(this, c, x, y - Math.max(0, y + 0.88 * Math.max(90 * Math.sin(a), 62 * Math.sin(a) + 46 * Math.abs(Math.cos(a))) + 1), a); },
  });
  /* ===== Yakusha: the hero of a kabuki play in the rough style; everything he does is a pose ===== */
  const WHITE = "#fff8ec", PAINT = "#dc2a1c";
  /* one stiff sleeve, stretched on its frame: x, y = its middle; the crest is a square in a diamond in a square */
  const board = (f, c, x, y, a, sx, sy, col, open) => f.at(c, x, y, a, () => {
    c.scale(sx, sy);
    const dark = hexTint(col, -0.4), n = 33;
    f.shape(c, [[n - 2, -n], [n + 7, -n + 5], [n + 7, n + 4], [n - 2, n]], open ? "#cfc6d6" : dark, 4);                                  // depth of the frame, the white lining
    f.shape(c, [[-n, -n], [0, -n + 2.5, n, -n], [n - 2, 0, n, n], [0, n - 2, -n, n], [-n + 2, 0, -n, -n]], f.cel(-n, n, n, -n, dark, col, 0.27), 4.4);
    f.line(c, [[-n + 5, -n + 6], [n - 5, -n + 6]], INK, 2.2); f.line(c, [[-n + 5, n - 6], [n - 5, n - 6]], INK, 2.2);
    f.line(c, [[0, -20], [20, -20], [20, 20], [-20, 20], [-20, -20], [0, -20]], WHITE, 6);
    f.flat(c, [[0, -17], [17, 0], [0, 17], [-17, 0]], WHITE); f.flat(c, [[0, -11], [11, 0], [0, 11], [-11, 0]], dark); f.flat(c, [[-5, -5], [5, -5], [5, 5], [-5, 5]], WHITE);
  });
  /* white hand; open = fingers spread for the gallery */
  const actorHand = (f, c, x, y, a, open) => f.at(c, x, y, a, () => {
    if (!open) { f.ball(c, 0, 0, 7.6, WHITE, 3.8); return; }
    for (const q of [-0.85, -0.36, 0.08, 0.52]) f.at(c, 3, 0, q, () => f.shape(c, [[2, -2.6], [15, -2.4], [18, 0, 15, 2.4], [2, 2.6]], WHITE, 3.2));
    f.at(c, 0, 3, 1.5, () => f.shape(c, [[0, -2.8], [10, -2.4], [13, 0, 10, 2.4], [0, 2.8]], WHITE, 3.2));
    f.ball(c, 1, 0, 7.4, WHITE, 3.4); f.flat(c, [[0, -5], [7, -5], [9, 0, 7, 5], [0, 5]], WHITE); f.line(c, [[-1, 3], [3, 0, 4, -4]], PAINT, 1.8);
  });
  /* the mie: where the head is in its roll, and whether he has just frozen. beat = strokes of the wooden clappers */
  const ROUND = 5.4, ROLL = 1.5;
  const mie = (f) => {
    if (calm() || (f.state !== "idle" && f.state !== "win")) return { x: 0, y: 0, a: 0, set: f.state === "win" || calm(), beat: 0 };
    const q = f.state === "win" ? Math.min(f.t / 0.42, 3) * ROLL : f.clock % ROUND, u = clamp(q / ROLL, 0, 1), w = easeInOut(u) * Math.PI * 2, s = q - ROLL;
    return { x: Math.sin(w) * 8, y: (1 - Math.cos(w)) * 3, a: Math.sin(w) * 0.34, set: s >= 0 && q < ROUND - 0.4, beat: [0, 0.24, 2.1, 2.3].reduce((m, b) => Math.max(m, s >= b ? 1 - (s - b) / 0.2 : 0), 0) };
  };

  /* a sword for the last row of the gallery */
  const longSword = (f, c, x, y, a) => f.at(c, x, y, a, () => {
    if (!f.holds()) c.scale(1, -0.7);                             // lies on its back edge, tip up
    f.shape(c, [[14, -7], [90, -7, 146, -21], [139, -4, 100, 5], [60, 9, 14, 7]], "#eef4fb", 4);
    f.flat(c, [[16, 5.4], [60, 7, 100, 3.4], [134, -5, 143, -18], [128, -7, 98, -1], [84, -2], [74, 2], [60, 0], [46, 3], [30, 1], [16, 3]], "#a9b6d0");
    f.line(c, [[18, -4.4], [90, -4.6, 138, -16.4]], "#7e8cab", 2.4);
    f.shape(c, [[-38, -5], [10, -5], [10, 5], [-38, 5]], "#2a2438", 3.8);
    for (let i = -32; i < 6; i += 9) f.flat(c, [[i, -4], [i + 7, -4], [i + 3, 4], [i - 4, 4]], "#ee5427");
    f.shape(c, [[-44, -6], [-37, -6], [-37, 6], [-44, 6]], "#f0c04a", 3.2);
    f.shape(c, [[9, -14], [16, -14], [16, 14], [9, 14]], f.cel(0, -14, 0, 14, "#ffe08a", "#c98a1e", 0.5), 3.6);
  });

  defineFoe({
    id: "yakusha", level: "n4", temper: "steady", name: "役者", sub: "YAKUSHA · THE KABUKI STAR", call: "HIM", size: 1.06,
    intro: "He reads one kanji in three acts and glares after every stroke. His sleeves have their own dressing room. Applause is not optional.",
    colors: { foe: "#ff5b2e", deep: "#8c2410", glow: "#ffe0cc", slab: "#7c2012", under: "#17101a", name: "#fff4e4" },
    palette: { robe: "#ee5427", trim: "#fff8ec", skin: "#fff8ec", helm: "#2a2438", crest: "#f0c04a", cloth: "#dc2a1c" },
    crest: [
      { fill: "#17131f", d: "M24 40 2 22-6 30-14 30-4 16 6 16 28 32ZM22 50-4 40-16 52-14 38-2 32 24 42ZM22 60-2 58-10 74-14 60-4 50 22 52ZM76 40 98 22 106 30 114 30 104 16 94 16 72 32ZM78 50 104 40 116 52 114 38 102 32 76 42ZM78 60 102 58 110 74 114 60 104 50 78 52Z" },
      { fill: "#fff8ec", stroke: "#17131f", "stroke-width": "3", d: "M48 6 14-14 6 4 44 16ZM52 6 86-14 94 4 56 16Z" },
      { fill: "#17131f", d: "M42 12 38-14Q50-26 62-14L58 12Z" },
      { fill: "#ff5b2e", d: "M41-4H59V4H41Z" },
      { fill: "#17131f", d: "M18 44Q18 8 50 8 82 8 82 44L78 62H22Z" },
      { fill: "#fff8ec", d: "M26 34Q50 20 74 34L78 58Q74 88 50 94 26 88 22 58Z" },
      { fill: "none", stroke: "#dc2a1c", "stroke-width": "5.4", "stroke-linecap": "round", d: "M45 44Q38 30 26 34M55 44Q62 30 74 34M44 58Q34 66 25 56M56 58Q66 66 75 56M42 66Q32 72 33 84M58 66Q68 72 67 84" },
      { fill: "#17131f", d: "M46 46 28 34 24 41 44 51ZM54 46 72 34 76 41 56 51Z" },
      { fill: "#fff", stroke: "#17131f", "stroke-width": "3", d: "M25 50Q35 40 47 54 35 63 25 50ZM75 50Q65 40 53 54 65 63 75 50Z" },
      { fill: "#17131f", d: "M37 52A4 4 0 1 0 45 52 4 4 0 1 0 37 52ZM60 51A4 4 0 1 0 68 51 4 4 0 1 0 60 51ZM37 82Q50 68 63 82 50 77 37 82Z" },
    ],
    build: { leg: [33, 33], arm: [30, 30], spine: 50, neck: 20, chains: [], gap: 172, size: 1, hop: 30 },
    // fall: in the ground's frame, flat on his face with one hand up
    poses: {
      idle:   pose(-4, -62, 0.02, 0, 64, -94, -1.02, 28, 0, -36, 0, -64, -92),
      coil:   pose(-14, -58, -0.16, 0.08, 42, -112, -2.86, 34, -30, -34, 0, -66, -88),
      dash:   pose(12, -66, 0.18, -0.08, 34, -138, -2.5, 50, -36, -34, -10, -56, -100),
      strike: pose(12, -50, 0.32, -0.16, 88, -80, 0.0, 56, 0, -56, 0, -52, -112),
      follow: pose(14, -46, 0.42, -0.18, 86, -66, 0.26, 57, 0, -58, 0, -54, -104),
      hit:    pose(-16, -58, -0.34, -0.25, 34, -118, -1.75, 30, -5, -40, 0, -66, -84),
      win:    pose(-6, -53, -0.1, 0.02, 68, -84, -0.92, 42, 0, -48, 0, -62, -146),
      fall:   pose(-78, -23, 1.5, -0.42, -56, -80, 0, 20, 0, 10, 0, -60, -10),
    },
    draw(c, S0) {
      c.save();
      const { S, k: down } = prone(this, c, S0, 136), { r, P, B } = S, red = P.robe, dark = hexTint(red, -0.42), black = P.helm, still = calm(), holds = this.holds(), hurt = this.state === "hit" || !holds, att = this.state === "attack", t = this.t, M = mie(this);
      trail(this, c, S, 138, 46, [[0, 1, "#17131f"], [0.04, 0.8, red], [0.1, 0.5, WHITE], [0.2, 0.32, PAINT]]);
      if (!holds) { const u = clamp(t / 0.62, 0, 1); longSword(this, c, lerp(20, 48, u), lerp(-84, -7, u * u) - Math.sin(u * Math.PI) * 56, Math.PI - 0.02 + (1 - u) * 5.4); }
      const up = holds && r.wy < -126, back = holds && Math.cos(r.wa) < -0.2;      // raised sleeve and drawn-back sword are behind the head
      if (back) this.weapon(c, r.wx, r.wy, r.wa);
      const plan = (a, side) => { const th = Math.atan2(a.h[1] - a.sh[1], (a.h[0] - a.sh[0]) * side) * 0.55, u = -27, v = 28; return [a.h[0] + side * (Math.cos(th) * u - Math.sin(th) * v), a.h[1] + Math.sin(th) * u + Math.cos(th) * v, side * th]; };
      const sleeve = (arm, side, lie) => { const [x, y, a] = plan(arm, side); board(this, c, lerp(x, lie[0], down), lerp(y, lie[1], down), lerp(a, lie[2], down), side * lerp(1, 1.12, down), lerp(1, 0.4, down), side > 0 ? red : hexTint(red, -0.2), side > 0); };
      // the scabbard, as long as everybody feared
      const slope = Math.min(0.36 - r.torso * 0.5 - down * 0.1, Math.asin(clamp((-r.hy - 6) / 112, 0, 1)));
      this.at(c, r.hx - 4, r.hy - 6, Math.PI - slope, () => {
        this.shape(c, [[-8, -5], [60, -5, 106, -15], [109, -4], [60, 8, -8, 6]], this.cel(0, -8, 0, 8, "#3c3552", "#17131f", 0.5), 4);
        for (const x of [16, 38, 60, 82]) this.line(c, [[x, -5 - x * 0.05], [x + 6, 5 - x * 0.05]], x % 4 ? WHITE : red, 4); this.line(c, [[101, -13], [104, -4]], P.crest, 4);
      });
      const farUp = this.state === "win", far = this.arm(c, S, -13, [r.ox, r.oy], 10, 8, black, black, r.ox < 0 ? -1 : 1);
      actorHand(this, c, far.h[0] - 4, far.h[1] - 3, farUp ? -1.9 : -2.7, holds);
      if (down < 0.5) sleeve(far, -1, [-112, -17, 0.05]);
      if (down > 0.55) this.shape(c, [[r.hx + 10, r.hy - 12], [r.hx - 40, r.hy - 16, r.bx - 30, -9], [r.bx - 40, 0], [r.hx + 10, 0]], this.cel(0, -30, 0, 0, dark, hexTint(red, -0.62), 0.5), 4.2);
      const leg = (fx, fy, side) => {                              // the trousers are longer than he is and trail behind
        const h = [r.hx + side * 7, r.hy], kn = joint(h[0], h[1], fx, fy - 8, B.leg[0], B.leg[1], -1), col = side > 0 ? hexTint(red, -0.1) : dark, low = Math.min(0, fy + 24);
        this.shape(c, [[h[0] + 15, h[1] - 6], [kn[0] + 22, kn[1] - 6, fx + 22, fy - 9], [fx + 26, fy - 1, fx + 20, fy], [fx + 2, Math.min(0, fy + 7)], [fx - 30, low], [fx - 31, low - 9], [kn[0] - 17, kn[1] + 8, h[0] - 15, h[1] - 2]], this.cel(-40, 0, 40, 0, tint(col, -0.34), col, side > 0 ? 0.4 : 0.62), 4.2);
        const ink = tint(red, -0.66);
        this.line(c, [[h[0] + 6, h[1] + 8], [kn[0] + 9, kn[1], fx + 10, fy - 4]], ink, 2); this.line(c, [[h[0] - 1, h[1] + 10], [kn[0], kn[1] + 4, fx - 5, fy - 4]], ink, 2); this.line(c, [[h[0] - 7, h[1] + 12], [kn[0] - 8, kn[1] + 6, fx - 18, Math.min(-6, fy + 6)]], ink, 2);
        this.line(c, [[fx + 21, fy - 6], [fx + 2, Math.min(-6, fy + 1), fx - 28, low - 5]], WHITE, 3.4);
      };
      if (down <= 0.55) { leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1); }
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-19, 2], [-24, -28, -25, -48], [-10, -60, 12, -58], [28, -50, 24, -26], [20, 2]], this.cel(-22, 0, 24, 0, "#17131f", black, 0.44), 4.2);
        this.shape(c, [[-14, -58], [-4, -62], [9, -34], [22, -58], [28, -52], [15, -14], [3, -14]], WHITE, 3.6);                          // three collars, one over the other
        this.flat(c, [[-7, -58], [-1, -60], [9.6, -38], [18, -57], [22, -56], [11, -24], [7, -24]], red); this.flat(c, [[-1, -59], [3, -60], [10, -45], [15, -58], [18.6, -57], [10.4, -34]], PAINT);
        this.flat(c, [[2, -60], [16, -60], [10, -46]], WHITE);
        this.shape(c, [[-22, -18], [23, -18], [24, 0], [-22, 0]], WHITE, 4); for (const x of [-15, -4, 7, 18]) this.flat(c, [[x - 3.4, -16], [x + 3.4, -16], [x + 3.4, -9], [x - 3.4, -9]], INK); for (const x of [-9.5, 1.5, 12.5]) this.flat(c, [[x - 3.4, -9], [x + 3.4, -9], [x + 3.4, -2], [x - 3.4, -2]], INK);
      });
      let near;
      const front = () => {
        if (holds && !back) this.weapon(c, r.wx, r.wy, r.wa);
        near = this.arm(c, { ...S, B: { ...B, spine: B.spine - 9 } }, 9, [r.wx, r.wy], 9.4, 8, black, black, 1);
        if (!holds) actorHand(this, c, near.h[0], near.h[1] - 3, lerp(-0.6, -1.5, down) + (still || down < 1 ? 0 : Math.sin(this.clock * 9) * 0.1), true);
        sleeve(near, 1, [-48, -22, 0.06]);
        if (holds) { actorHand(this, c, near.h[0], near.h[1], 0, false); this.at(c, near.h[0], near.h[1], r.wa, () => { for (const x of [-3, 1, 5]) this.line(c, [[x, -4], [x, 5]], "#a59aae", 1.6); }); }
      };
      if (up) front();
      if (down >= 0.5) sleeve(far, -1, [-112, -17, 0.05]);
      if (!holds) front();
      this.at(c, lerp(S.head[0] + 1, 2, down) + M.x, lerp(S.head[1] - 4, -29, down) + M.y, r.torso * 0.3 + r.head + M.a, () => {
        const jolt = 1.36 * (1 + M.beat * 0.05); c.scale(jolt, jolt);
        const hair = "#1b1626", gloss = "#6a6096";
        // paper wings and the great topknot
        for (const s of [1, -1]) {
          this.shape(c, [[0, -17], [s * 10, -30], [s * 33, -40], [s * 38, -27], [s * 14, -16]], s > 0 ? "#e2dbe6" : WHITE, 3.4);
          this.line(c, [[s * 4, -19], [s * 35, -34]], "#a59aae", 1.6); this.line(c, [[s * 6, -18], [s * 36.6, -30]], "#a59aae", 1.3);
        }
        this.shape(c, [[-5, -17], [-7, -32], [-12, -43], [-2, -51, 9, -45], [16, -41, 17, -34], [9, -37, 7, -30], [6, -17]], this.cel(-8, 0, 12, 0, hair, "#3a3354", 0.62), 3.4);
        this.line(c, [[-3, -33], [-5, -39, -4, -43]], gloss, 1.4); this.line(c, [[2, -33], [2, -39, 5, -42]], gloss, 1.4);
        this.shape(c, [[-7, -29], [8, -28], [7, -21], [-6, -21]], red, 3); this.line(c, [[-6, -25], [7, -24.4]], WHITE, 1.6);
        // side locks, lacquered stiff like the legs of a crab
        const lock = (x, y, a, l, s) => this.at(c, x, y, a, () => { c.scale(1, s); this.shape(c, [[-4, -3.4], [l * 0.6, -5.4], [l, 1.6], [l * 0.93, 4.4], [l * 0.55, 1], [-4, 3.4]], hair, 2.8); this.line(c, [[2, -1.8], [l * 0.55, -3], [l * 0.86, 0.6]], gloss, 1.4); });
        for (const [y, a, l] of [[-11, 0.62, 18], [-5, 0.26, 20], [1, -0.08, 20], [7, -0.42, 17]]) lock(14, y, -a, l, 1);
        for (const [y, a, l] of [[-12, 0.66, 23], [-6, 0.32, 26], [0, 0, 27], [6, -0.32, 26], [11, -0.66, 21]]) lock(-11, y, Math.PI + Math.max(a, down * -0.3), l, -1);
        this.shape(c, [[-14, 10], [-19, -10, -10, -18], [2, -25, 13, -17], [20, -10, 17, 8], [2, 12, -14, 10]], this.cel(-16, 0, 18, -4, hair, "#332c4a", 0.6), 3.4);
        // white face, three-quarter: the nose is right of the middle
        this.shape(c, [[-13, -6], [-14, 6], [-12, 17, 2, 21.6], [14, 19, 16.4, 6], [17, -4, 15, -8], [7, -14, 3, -9], [-5, -14, -13, -6]], this.cel(-14, 4, 16, -2, "#cbbfd2", WHITE, 0.22), 3.2);
        const p = (l, w = 2.6) => this.line(c, l, PAINT, w);
        p([[2.6, -2], [-2, -10, -11.4, -6]], 3); p([[7.6, -2], [10, -9, 15, -6]], 2.8); p([[2, 3.6], [-4, 8.6, -12, 3.4]], 3); p([[8.4, 3.6], [12, 7.4, 15.4, 3]], 2.6);
        p([[2, 7], [-6, 9, -6.4, 16.4]], 3); p([[9, 7], [13.4, 9, 12.4, 15.4]], 2.6); p([[2.6, 18.6], [5, 17, 7.6, 18.4]], 2.4);
        this.line(c, [[6, 0], [9, 5.4], [5.4, 6.8]], "#5b4a5e", 1.8);
        // brows and the famous glare: one eye stays on you, the other goes to look at the nose
        const a0 = hurt ? 2 : 0;
        this.flat(c, [[3.4, -2.6 - a0], [-4, -8 - a0 * 0.4, -12.6, -8.6 + a0], [-12, -5 + a0], [-4, -4.6 - a0 * 0.4, 2.6, 0.2 - a0]], INK); this.flat(c, [[7.4, -2.6 - a0], [11, -7.6, 16, -8.6 + a0], [16, -5.4 + a0], [11, -4.4, 8, 0 - a0]], INK);
        if (!holds && t > 0.3) { cross(this, c, -4.4, 1.6, 2.6, INK, 2.4); this.line(c, [[9, 1], [12, 3.6, 15, 1]], INK, 2.4); }
        else if (hurt) { this.line(c, [[-9, -1], [-1, 1.4], [-8, 3.4]], INK, 2.4); this.line(c, [[15, -1], [9, 1.2], [14.4, 3]], INK, 2.4); }
        else {
          const w = M.set ? 1.7 : 0;                               // in the pose the eyes open wide
          this.flat(c, [[-10.8, 0.4], [-5, -5.4 - w, 2.2, 1.8], [-4, 6 + w, -10.8, 0.4]], INK); this.flat(c, [[-9, 0.4], [-4.6, -3.4 - w, 0.8, 1.6], [-4, 4 + w, -9, 0.4]], "#ffffff");
          this.flat(c, [[16.2, 0.2], [12, -4.6 - w, 7.6, 1.8], [12, 5 + w, 16.2, 0.2]], INK); this.flat(c, [[15, 0.2], [12, -2.8 - w, 8.8, 1.6], [12, 3.4 + w, 15, 0.2]], "#ffffff");
          dot(this, c, M.set ? -1.7 : -4.6, M.set ? 1.1 : 0.3, 2, INK); dot(this, c, 12.4, 0.2, 1.7, INK);
        }
        // mouth: a bow turned down, or the great shout
        if (att && t > 0.12 && t < 0.5 || hurt) { this.flat(c, [[-1.6, 15], [0, 8.4, 6, 8.6], [11.4, 8.6, 11.4, 14.4], [6, 18.6, -1.6, 15]], INK); this.flat(c, [[1, 14.6], [6, 11.6, 9.6, 14], [6, 16.4, 1, 14.6]], PAINT); this.flat(c, [[1.4, 10.4], [6, 8.6, 10, 10.2], [6, 11.4, 1.4, 10.4]], "#ffffff"); }
        else if (this.state === "win" && M.set) {                  // and out comes the tongue
          this.flat(c, [[-2.4, 14], [0, 7.6, 6, 7.8], [12, 7.8, 12, 13.6], [6, 18.6, -2.4, 14]], INK); this.flat(c, [[0.4, 9.6], [6, 7.8, 10.6, 9.4], [6, 10.8, 0.4, 9.6]], "#ffffff"); this.shape(c, [[2, 12], [6, 10.4, 9.4, 11.8], [10.4, 20, 6.6, 21], [2.6, 21, 2, 12]], "#f0503c", 2); this.line(c, [[5.8, 13], [6.2, 17.6]], "#8c1712", 1.4);
        } else { this.flat(c, [[-2.4, 14.6], [5, 6.6, 12, 14], [6, 11.6, -2.4, 14.6]], INK); this.line(c, [[2, 15], [5.4, 13.8, 8.6, 14.8]], PAINT, 2.2); }
      });
      if (holds && !up) front();
      // wooden clappers on their board: they mark the pose, with nobody to be seen holding them
      if ((this.state === "idle" || this.state === "win") && !still) {
        const g = clamp(t * 6, 0, 1), b = M.beat, lift = b > 0 ? (1 - b) * 12 : 12;
        this.at(c, 82, 0, 0, () => {
          c.scale(g * 0.86, g * 0.86);
          this.shape(c, [[-20, -6], [18, -6], [21, 0], [-23, 0]], this.cel(0, -6, 0, 0, "#c99252", "#8a5a30", 0.5), 3);
          for (const s of [-1, 1]) this.at(c, s * 8, -9 - (s < 0 && b > 0 ? Math.min(12, lift + 5) : lift), s * (0.12 + lift * 0.016), () => this.shape(c, [[-6, -4], [6, -4], [6, 4], [-6, 4]], "#e3b878", 3));
          if (b > 0.15) for (const a of [-2.7, -2.1, -1.05, -0.45]) this.line(c, [[Math.cos(a) * (22 - b * 4), -8 + Math.sin(a) * (22 - b * 4)], [Math.cos(a) * (36 - b * 8), -8 + Math.sin(a) * (36 - b * 8)]], WHITE, 3 * b + 0.6);
        });
      }
      if (att && !still && t > 0.19 && t < 0.46) {                 // the stamp
        const u = (t - 0.19) / 0.27; for (const [x, s] of [[r.fx + 26, 1], [r.fx - 34, -1]]) for (const [d, h] of [[14, 9], [27, 6], [38, 3.6]]) this.ball(c, x + s * d * (0.4 + u), -h * (0.5 + u * 0.7), h * (1 - u) + 0.4, "#e9dcc6", 2.6 * (1 - u) + 0.2);
      }
      if (down > 0.9 && !still) for (let i = 0; i < 5; i++) {        // paper snow from the flies
        const v = (this.clock * 0.35 + i * 0.23) % 1, x = -120 + i * 31 + Math.sin(v * 9 + i) * 7; this.at(c, x, -118 + v * 116, v * 11 + i, () => this.shape(c, [[-3, -2.4], [3, -2.4], [3, 2.4], [-3, 2.4]], i % 2 ? WHITE : "#ffb79a", 1.8));
      }
      c.restore();
    },
    weapon(c, x, y, a) { if (this.holds()) longSword(this, c, x, y, a); },
  });
}
