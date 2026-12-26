/* Kanji Duel — two more N2 enemies: Shachihoko, Yōtō. The place: a burning castle at night. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const out = (f) => f.state === "defeat" && f.t > 0.6;            // eyes closed
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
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
  /* a drop of water or a splinter of light, pointing along +x */
  const drop = (f, c, x, y, a, l, w, col, ink = 2.6) => f.at(c, x, y, a, () => f.shape(c, [[l, 0], [l * 0.2, -w * 1.1, -l * 0.35, -w * 0.8], [-l * 0.8, 0, -l * 0.35, w * 0.8], [l * 0.2, w * 1.1, l, 0]], col, ink));

  /* ===== Shachihoko: the golden fish from the ridge of the roof, standing on its chest with the tail over its head ===== */
  defineFoe({
    id: "shachi", level: "n2", temper: "steady", name: "金鯱", sub: "SHACHIHOKO · THE GOLDEN FISH", call: "IT", size: 1.06,
    intro: "It was put on the roof to keep fire away. The castle is burning, so it is in a foul mood. One stroke out of place and the tail comes down.",
    colors: { foe: "#ffd23f", deep: "#8a4a08", glow: "#fff3b8", slab: "#0f4a42", under: "#c8321c", name: "#ffe68a" },
    palette: { robe: "#f4b41e", trim: "#1f9c80", skin: "#ffcf3a", helm: "#0f5548", crest: "#ffe27a", cloth: "#e2401f" },
    crest: [
      { fill: "#1f9c80", d: "M50 20 40 8 26-14 41-8 50-20 59-8 74-14 60 8Z" },
      { fill: "#22a688", d: "M22 30 0 18 8 36-8 44 8 54-2 70 16 72 84 72 102 70 92 54 108 44 92 36 100 18 78 30Z" },
      { fill: "#ffd03a", d: "M20 28 18 4 36 14Q50 8 64 14L82 4 80 28Q94 46 86 66L70 78H30L14 66Q6 46 20 28Z" },
      { fill: "#b36a10", d: "M50 11Q58 11 64 14L82 4 80 28Q94 46 86 66L70 78H50Z", opacity: ".55" },
      { fill: "#160d1c", d: "M26 68Q50 58 74 68L70 90 50 98 30 90Z" },
      { fill: "#e2401f", d: "M31 70Q50 62 69 70L66 86 50 93 34 86Z" },
      { fill: "#fff6d8", d: "M30 66 41 66 36 82ZM70 66 59 66 64 82ZM43 90 46 80 49 91ZM57 90 54 80 51 91Z" },
      { fill: "#0f5548", d: "M46 44 32 40 18 42 8 26 24 30 36 28 48 36ZM54 44 68 40 82 42 92 26 76 30 64 28 52 36Z" },
      { fill: "#fffbe6", d: "M24 44 45 49Q42 58 33 57 25 54 24 44ZM76 44 55 49Q58 58 67 57 75 54 76 44Z" },
      { fill: "#160d1c", d: "M33 50A3.6 3.6 0 1 1 40 50 3.6 3.6 0 1 1 33 50ZM60 50A3.6 3.6 0 1 1 67 50 3.6 3.6 0 1 1 60 50Z" },
      { fill: "#ffe88a", d: "M36 62Q38 52 50 52 62 52 64 62 58 68 50 66 42 68 36 62Z" },
      { fill: "#160d1c", d: "M40 61Q43 56 47 61ZM60 61Q57 56 53 61Z" },
    ],
    build: { leg: [30, 30], arm: [20, 20], spine: 40, neck: 10, chains: [], gap: 125, size: 1, hop: 34 },
    /* weapon hand: the neck, with the lean of the head · hip: the chest · cx, cy: the bend at the back · other hand: the bend above · ex, ey: root of the tail
       fa: how far the tail fan is bent on · fan: how wide it stands open · spin: somersault */
    poses: {
      idle:   more({ cx: -46, cy: -60, ex: -16, ey: -139, fa: 0.12, fan: 0.95, spin: 0, jaw: 0.45 }, -12, -31, 0, 0, 16, -50, 0, 30, 0, -40, 0, -49, -104),
      coil:   more({ cx: -52, cy: -46, ex: -66, ey: -134, fa: -0.35, fan: 0.55, spin: -0.12, jaw: 0.1 }, -18, -27, 0, 0, 8, -38, 0.22, 28, 0, -46, 0, -70, -90),
      dash:   more({ cx: -44, cy: -58, ex: -2, ey: -132, fa: 0.5, fan: 0.6, spin: 4.1, jaw: 0.6 }, -10, -36, 0, 0, 18, -58, 0.3, 30, 0, -34, 0, -40, -106),
      strike: more({ cx: -40, cy: -64, ex: 70, ey: -130, fa: 0.3, fan: 0.8, spin: 6.283, jaw: 1 }, -12, -30, 0, 0, 16, -46, 0.24, 34, 0, -40, 0, 2, -136),
      follow: more({ cx: -38, cy: -64, ex: 78, ey: -108, fa: 0.35, fan: 0.95, spin: 6.283, jaw: 0.8 }, -12, -29, 0, 0, 16, -42, 0.3, 34, 0, -40, 0, 12, -130),
      hit:    more({ cx: -54, cy: -62, ex: -52, ey: -144, fa: -0.2, fan: 0.4, spin: -0.1, jaw: 1 }, -22, -32, 0, 0, 0, -60, -0.42, 24, 0, -48, 0, -68, -108),
      win:    more({ cx: -46, cy: -62, ex: -20, ey: -142, fa: 0, fan: 1.2, spin: 0, jaw: 1 }, -12, -33, 0, 0, 14, -56, -0.42, 30, 0, -40, 0, -53, -106),
      fall:   more({ cx: -50, cy: -60, ex: -30, ey: -146, fa: 0, fan: 0.7, spin: 0, jaw: 0.7 }, -14, -31, 0, 0, 12, -48, 0, 30, 0, -40, 0, -54, -110),
    },
    draw(c, S) {
      const { r, P } = S, now = calm() ? 0 : this.clock, down = fallen(this, r), live = 1 - down, gold = P.robe, deep = "#a35f0c", jade = P.trim, jdim = P.helm, red = P.cloth, brown = "#6b340a", blue = "#54c6e8", foam = "#dcf8ff";
      const pivot = [-10, -80], tailAt = (q) => { const x = q.ex + 30 - pivot[0], y = q.ey - pivot[1], s = Math.sin(q.spin), k = Math.cos(q.spin); return [this.offset(q) + pivot[0] + x * k - y * s, q.lift + pivot[1] + x * s + y * k]; };
      // water thrown up by the tail on its way over
      if (this.state === "attack" && this.t > 0.16 && this.t < 0.34 && !calm() && this.mode === "ink") {
        const N = 12, end = Math.min(this.t, 0.25), beg = Math.max(0.155, this.t - 0.12), pts = Array.from({ length: N }, (_, i) => tailAt(this.rig(lerp(beg, end, i / (N - 1))))), here = this.offset(r);
        if (end > beg) for (const [w, col] of [[30, blue], [15, foam]]) {
          const L = [], R = [];
          pts.forEach((p, j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(N - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w / 2 * Math.sin(Math.PI * 0.62 * j / (N - 1)), nx = -(b[1] - a[1]) / d * q, ny = (b[0] - a[0]) / d * q; L.push([p[0] - here + nx, p[1] - r.lift + ny]); R.push([p[0] - here - nx, p[1] - r.lift - ny]); });
          const back = R.reverse(); this.flat(c, [L[0], ...soft(L), back[0], ...soft(back)], col);
        }
      }
      c.save();
      if (this.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift * down); }                         // it topples backwards and lies stretched out
      else if (r.spin && !calm()) { c.translate(pivot[0], pivot[1] - 36 * Math.max(0, Math.abs(Math.sin(r.spin / 2)) - 0.06)); c.rotate(r.spin); c.translate(-pivot[0], -pivot[1]); }
      const D = (p, q) => lerp2(p, q, down), sway = Math.sin(now * 1.5) * 3 * live, chest = D([r.hx, Math.min(-25, r.hy)], [-38, -25]), neck = D([r.wx, r.wy], [-8, -28]), arc = Math.sin(Math.PI * down) * 26, root = D([r.ex + sway - arc * 1.6, r.ey - arc], [-124, -9]);
      const N = 17, pts = spline([neck, chest, D([r.cx, r.cy], [-68, -25]), D([r.ox + sway * 0.4 - arc, r.oy], [-98, -16]), root], N);
      const half = pts.map((_, i) => { const t = i / (N - 1); return t < 0.35 ? 20 + 5 * Math.sin(t / 0.35 * Math.PI / 2) : lerp(25, 7, Math.pow((t - 0.35) / 0.65, 1.05)); });
      const T = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); });
      const on = (i, u, h = 0) => [pts[i][0] - Math.sin(T[i]) * (half[i] * u + h), pts[i][1] + Math.cos(T[i]) * (half[i] * u + h)];          // u 1 = the spined back, -1 = belly
      // fin: a hand of rays with skin between them, from (0,0) along +x
      const fin = (x, y, a, len, spread, n, col, ray, squash = 1) => this.at(c, x, y, a, () => {
        c.scale(1, squash);
        const tip = (k, q) => [Math.cos(k * spread) * q, Math.sin(k * spread) * q], ks = Array.from({ length: n }, (_, i) => -1 + 2 * i / (n - 1)), edge = [[-3, -6]];
        ks.forEach((k, i) => { edge.push(tip(k, len * (0.9 + 0.14 * Math.abs(k)))); if (i < n - 1) edge.push(tip((k + ks[i + 1]) / 2, len * 0.72)); });
        this.shape(c, [...edge, [-3, 6]], col);
        for (const k of ks) this.line(c, [tip(k, 7), tip(k, len * 0.8)], ray, 2.6);
      });
      // far fins
      const foot = (a, to, w, col, ray) => {                  // a front fin planted on the ground, rays spread like toes
        const [x, y] = to;
        this.shape(c, [[a[0] - w * 0.6, a[1]], [x - w * 1.1, lerp(a[1], y, 0.6), x - w * 1.15, y - 1], [x - w * 0.4, y - 4], [x - w * 0.1, y], [x + w * 0.35, y - 5], [x + w * 0.8, y], [x + w * 1.05, y - 6], [x + w * 1.8, y - 1], [x + w * 1.1, lerp(a[1], y, 0.5), a[0] + w * 0.7, a[1] - 2]], col);
        for (const [k, m] of [[-0.9, -0.3], [0, 0], [0.85, 0.3], [1.5, 0.5]]) this.line(c, [[a[0] + w * m, a[1] + 6], [x + w * k * 0.8, lerp(a[1], y, 0.6), x + w * k * 0.96, y - 5]], ray, 2.4);
      };
      foot(D([chest[0] + 18, chest[1] - 2], [-24, -20]), D([r.fx + 6, r.fy], [-6, -5]), 12, jdim, tint(jdim, -0.5));
      fin(...D([r.cx + 2, Math.min(-37, r.cy + 12)], [-76, -20]), lerp(1.9, 2.6, down), 34, 0.42, 3, jdim, tint(jdim, -0.5), lerp(1, 0.6, down));                       // belly fin at the back
      // spined fin along the back
      const crest = [on(1, 0.7)], tips = [];
      for (let i = 2; i < N - 1; i += 2) {
        const h = 25 * Math.sin(Math.PI * (0.2 + 0.68 * i / N)) * (1 - 0.35 * down) * clamp(1.15 + (T[i + 1] - T[i - 1]) * 0.1, 0.6, 1) + Math.sin(now * 2.4 - i * 0.7) * 1.2 * live, p = on(i, 1, h), k = T[i], q = [p[0] + Math.cos(k) * 9, p[1] + Math.sin(k) * 9];
        crest.push([...on(i, 1, h * 0.5), ...q], on(Math.min(N - 1, i + 1), 1, h * 0.3)); tips.push([on(i + 1, 0.9), q]);
      }
      crest.push(on(N - 2, 0.7)); this.shape(c, crest, jade);
      for (const [a, b] of tips) this.line(c, [a, lerp2(a, b, 0.74)], P.crest, 2.8);
      // tail fan
      const up = T[N - 1] + r.fa + sway * 0.012, ta = down ? lerp(up > 1 ? up - Math.PI * 2 : up, 0.02 - Math.PI, down) : up, beat = Math.sin(now * 2.2) * 0.05 * live, sq = lerp(1, 0.3, down);
      fin(root[0], root[1], ta, 60, r.fan + beat, 7, jade, jdim, sq); fin(root[0], root[1], ta, 40, (r.fan + beat) * 0.92, 5, gold, deep, sq);
      this.at(c, root[0], root[1], ta, () => { c.scale(1, sq); this.flat(c, [[8, -4 * r.fan], [28, -21 * r.fan], [31, -13 * r.fan], [13, -2 * r.fan]], "#fff6cc"); });
      const ring = () => this.at(c, root[0], root[1], T[N - 1], () => { const h = half[N - 1] + 2.4; this.shape(c, [[-5, -h], [4, -h - 1], [7, 0, 4, h + 1], [-5, h]], this.cel(0, -9, 0, 9, P.crest, deep, 0.5), 3.2); });
      // body, belly plates, scales
      const side = (u) => pts.map((_, i) => on(i, u)), top = side(1), low = side(-1), seam = lerp(-0.42, 0.1, down), mid = side(seam).reverse(), rev = low.slice().reverse();
      this.shape(c, [top[0], ...soft(top), rev[0], ...soft(rev)], deep);
      this.flat(c, [low[0], ...soft(low), mid[0], ...soft(mid)], "#ffe9a4");
      for (let i = 1; i < N - 1; i++) { const a = on(i, -0.95), b = on(i, seam); this.line(c, [a, b], "#b5701a", 2.4); }
      if (this.mode === "ink") {
        const sweep = calm() ? -1 : (now * 0.42) % 1.9;                                                             // a gleam that runs along the gold
        for (let i = N - 1; i >= 0; i--) for (const u of i % 2 ? [0.7, 0.2, -0.26] : [0.46, -0.04]) {
          if (u < seam + 0.1) continue;                                // lying on its side it shows its belly
          const p = on(i, u), h = half[i] * 0.29, lit = u + Math.cos(T[i]) * 0.12, hot = Math.abs(i / N - sweep) < 0.07, step = 7.4 + h * 0.35;
          c.save(); c.translate(p[0], p[1]); c.rotate(T[i]);
          this.path(c, [[-7, -h], [step * 0.7, -h * 1.1, step, 0], [step * 0.7, h * 1.1, -7, h]]);
          c.fillStyle = hot ? "#fff6cc" : lit > 0.35 ? "#ffd94a" : lit > -0.1 ? gold : "#cf8512"; c.fill(); c.strokeStyle = brown; c.lineWidth = 2; c.stroke();
          if (lit > 0.35) this.line(c, [[-2, -h * 0.55], [step * 0.4, -h * 0.55, step * 0.62, -h * 0.1]], "#fffbe0", 1.8);
          c.restore();
        }
      }
      this.path(c, [top[0], ...soft(top), rev[0], ...soft(rev)]); if (this.mode === "ink") { c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); } ring();
      // head: half tiger, half dragon
      this.at(c, neck[0], neck[1], lerp(r.wa, -0.34, down), () => {
        const j = r.jaw * 13 * (1 - 0.45 * down), w = Math.sin(now * 2.6) * 1.6 * live, face = this.cel(-10, -34, 8, 20, P.skin, "#c27a10", 0.62, "#fff0a0");
        this.shape(c, [[8, -28], [0, -46 + w], [-9, -33], [-24, -44 + w], [-24, -28], [-42, -30], [-33, -14], [-48, -6 + w], [-33, 2], [-40, 18 - w - 9 * down], [-24, 16 - 5 * down], [-22, 30 - 13 * down], [-8, 22 - 5 * down], [6, 12]], jade);              // mane of fins
        for (const p of [[-2, -40], [-20, -38], [-36, -26], [-41, -5], [-34, 14], [-19, 25]]) this.line(c, [[p[0] * 0.55, p[1] * 0.55], [p[0] * 0.94, p[1] * 0.94]], jdim, 2.6);
        this.shape(c, [[-10, 4], [-14, 20, 2, 25 + j * 0.6], [16, 33 + j, 34, 28 + j], [44, 24 + j, 41, 14 + j], [30, 12 + j * 0.5, 4, 4]], this.cel(0, 8, 6, 40, gold, "#94530c", 0.5));                    // lower jaw
        this.shape(c, [[0, 2], [44, -2], [39, 16 + j], [22, 23 + j, 8, 18 + j * 0.7], [0, 14, 0, 2]], "#7d1610", 3);
        this.flat(c, [[6, 10], [20, 6 + j * 0.4, 36, 15 + j], [22, 22 + j, 9, 17 + j * 0.7]], red);
        if (out(this)) { this.shape(c, [[24, 12 + j], [38, 6 + j, 50, 14 + j], [58, 24 + j, 50, 31 + j], [42, 32 + j, 41, 22 + j], [34, 16 + j, 24, 20 + j]], red, 3); this.line(c, [[32, 14 + j], [44, 14 + j, 49, 24 + j]], "#8a1a10", 2); }
        for (const [x, y, h] of [[37, 15, 12], [28, 18.6, 6], [21, 19, 6]]) this.flat(c, [[x - 3.4, y + j], [x + 0.6, y - h + j], [x + 3.4, y - 0.6 + j]], "#fff8e0");
        this.shape(c, [[-13, -20], [-24, -40, -12, -45], [2, -42, 4, -27]], P.skin, 3.6); this.flat(c, [[-10, -26], [-16, -37, -11, -39], [-3, -36, -2, -28]], red);                                       // ear
        this.shape(c, [[-18, 10], [-27, -14, -14, -27], [0, -38, 16, -29], [22, -26, 26, -20], [34, -29, 46, -23], [56, -16, 52, -4], [49, 4, 42, 2], [30, -3, 20, 5], [10, 13, -2, 10], [-10, 16, -18, 10]], face);
        this.flat(c, [[27, -17], [36, -26, 45, -20], [51, -15, 46, -13], [36, -16, 28, -12]], "#fff0a0"); this.flat(c, [[-13, -15], [-21, -8, -17, 1], [-14, -4, -8, -11]], "#fff6cc"); this.flat(c, [[3, -4], [14, -2, 24, -6], [14, 2, 2, 0]], "#fff0a0");
        for (const [x, l] of [[42, 14], [23, 11]]) this.shape(c, [[x - 5, x > 30 ? 0 : 2], [x - 2, l * 0.7, x + 1, l + 3], [x + 5, l * 0.5, x + 5, 0]], "#fff8e0", 2.4);
        this.flat(c, [[29, 0], [31, 6], [33.6, -0.6]], "#fff8e0"); this.flat(c, [[34, -1], [36, 5], [38, 0]], "#fff8e0");
        this.flat(c, [[43, -16], [50, -18, 50.6, -11], [46, -9, 43, -16]], INK); this.line(c, [[38, -13], [40, -5, 48, -5]], brown, 2.4);
        for (const [x, y] of [[-14, -6], [-13, 1]]) this.flat(c, [[x - 5, y - 1], [x + 4, y - 4, x + 12, y + 1], [x + 3, y + 1, x - 4, y + 4]], brown);                                                   // tiger stripes
        // eyes under brows like breaking waves
        if (out(this)) for (const [x, y, s] of [[13, -13, 5], [33, -18, 3.6]]) { this.line(c, [[x - s, y - s], [x + s, y + s]], INK, 3.2); this.line(c, [[x + s, y - s], [x - s, y + s]], INK, 3.2); }
        else {
          const shut = !calm() && (now % 3.7) < 0.12;
          for (const [x, y, q] of [[13, -13, 7.6], [32.4, -19, 5]]) { if (shut) { this.line(c, [[x - q, y], [x, y + 4, x + q, y]], INK, 3); continue; } this.ball(c, x, y, q, "#fffbe6", 3); dot(this, c, x + q * 0.34, y + 0.8, q * 0.52, red); dot(this, c, x + q * 0.42, y + 0.8, q * 0.28, INK); }
        }
        this.shape(c, [[25, -13], [19, -20, 6, -20], [-6, -19, -10, -26], [-14, -20, -22, -26], [-19, -37, -10, -36], [-2, -36, 4, -31], [18, -32, 25, -13]], jdim, 3);
        this.shape(c, [[28, -19], [30, -27, 38, -29], [42, -32, 41, -38], [49, -31, 44, -25], [38, -20, 28, -19]], jdim, 3);
        this.line(c, [[17, -20], [8, -27, -3, -27]], jade, 2.4);
        // feelers
        for (const [k, col] of [[6, INK], [3, P.crest]]) { this.line(c, [[45, -4], [58, 0 + w, 60, 10], [60, 17 + w, 54, 16 + w]], col, k); this.line(c, [[2, 10], [-4, 24, 6, 33 + w], [13, 37, 16, 31 + w]], col, k); }
      });
      // near front fin
      foot(D([chest[0] + 8, chest[1] + 1], [-46, -30]), D([r.fx - 26, r.fy], [-54, -7]), 13, jade, jdim);
      this.shape(c, [[chest[0] - 2, chest[1] - 6], [chest[0] + 8, chest[1] - 14, chest[0] + 20, chest[1] - 5], [chest[0] + 18, chest[1] + 8, chest[0] + 6, chest[1] + 8], [chest[0] - 4, chest[1] + 4, chest[0] - 2, chest[1] - 6]], gold, 3.2);
      const mouth = [neck[0] + 42, neck[1] + 14];
      if (this.state === "idle" && !calm()) { const q = (now * 0.7) % 1; if (q < 0.75) drop(this, c, mouth[0] - 6, mouth[1] + 14 + q * q * 40, -Math.PI / 2, 6 * Math.min(1, q * 5), 3 * Math.min(1, q * 5), blue); }           // it still leaks a little
      if (this.state === "win") {                                 // a triumphant fountain
        const g = clamp(this.t / 0.35, 0, 1), y = (k) => -98 - 58 * g + k, s = Math.sin(now * 6) * 2;
        this.shape(c, [[56, -62], [70, -92, 74 + s, y(6)], [66, y(-2), 59, y(8)], [60, y(-16), 80 + s, y(-12)], [100, y(-14), 104, y(12)], [94, y(0), 87 + s, y(8)], [84, -90, 67, -57]], blue, 3.4);
        this.flat(c, [[59, -63], [75, -92, 78 + s, y(2)], [74, y(-8), 85, y(-6)], [82, -90, 64, -60]], foam);
        for (let i = 0; i < 4; i++) { const q = (now * 0.9 + i * 0.27) % 1; drop(this, c, 81 + (i % 2 ? 1 : -1) * (14 + q * 16), y(0) + q * q * 70, Math.PI / 2, 6 * g, 3 * g, i % 2 ? foam : blue); }
      }
      c.restore();
      // the fan lands: water and gold sparks
      if (this.state === "attack" && this.t > 0.215 && this.t < 0.42 && !calm()) {
        const e = clamp((this.t - 0.215) / 0.2, 0, 1), x = r.ex + 48, y = r.ey + 22, k = 1 - e;
        for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, d = (24 + (i * 7) % 5 * 5) * (0.7 + easeOut(e) * 1.1); drop(this, c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9 + e * e * 18, a, (i % 3 ? 11 : 15) * k + 1, (i % 3 ? 4 : 3) * k + 0.4, i % 3 ? (i % 2 ? blue : foam) : "#ffe27a"); }
      }
    },
  });

  /* ===== Yōtō: a cursed sword that wears its last owner ===== */
  const LONG = 112;
  /* o.edge 1 = cutting side down, -1 = up · o.eye 0 closed … 1 open … 1.3 wide, -1 laughing · o.drag: talismans blown back · o.heat: the aura */
  const cursed = (f, c, x, y, a, o) => {
    const now = calm() ? 0 : f.clock, L = LONG, beat = calm() ? 0.7 : 0.5 + 0.5 * Math.sin(now * 4.2), ed = Math.abs(o.edge) < 0.15 ? 0.15 : o.edge, red = "#ff3355";
    f.at(c, x, y, a, () => {
      // talismans on a cord, torn off and dangling
      for (const [k, l, ph] of [[-0.24, 25, 0], [0.26, 19, 1.3]]) f.at(c, -36, 0, lerp(-a + Math.PI / 2 + k + Math.sin(now * 2.1 + ph) * 0.12, Math.PI + k * 0.6, o.drag), () => {
        f.line(c, [[0, 0], [8, 0]], "#c8173c", 2.6);
        f.shape(c, [[7, -5], [7 + l, -5.4], [4 + l, -1.6], [8 + l, 1], [5 + l, 5], [7, 5]], "#f4ead0", 3);
        f.line(c, [[11, 0], [2 + l, 0]], "#c8173c", 1.8); f.line(c, [[12, -3], [15, 3]], "#c8173c", 1.8); f.line(c, [[18, -3], [19, 3]], "#c8173c", 1.8);
      });
      c.save(); c.scale(1, ed);
      if (f.mode === "ink" && o.heat > 0) {
        for (const [w, al] of [[40, 0.12], [25, 0.2]]) { c.globalAlpha = f.alpha * al * o.heat * (0.75 + 0.25 * beat); f.line(c, [[26, 0], [L * 0.7, 0, L + 18, -11]], red, w); } c.globalAlpha = f.alpha;
      }
      if (o.heat > 0.05) {                                  // tongues of the curse along the back of the blade
        const lick = (h, s) => { const z = [[20, -2]]; for (let i = 0; i < 6; i++) { const u = 26 + i * 16, b = -4 - i * i * 0.36, t = (h + 4 * Math.sin(now * 7 + i * 2.1)) * o.heat; z.push([u + 1, b - t * 0.9, u + 13 + s, b - t - 3], [u + 10, b - t * 0.3, u + 15, b - 3]); } z.push([L + 14, -8], [L * 0.6, 4, 20, 4]); return z; };
        f.shape(c, lick(13, 0), "#8c1238", 3); f.flat(c, lick(7, -1), red);
      }
      f.shape(c, [[20, -5.5], [27, -6], [28, -13], [36, -6.2], [40, -6.2], [42, -12], [49, -6.4], [L * 0.75, -7, L + 22, -20], [L + 13, -3, L * 0.86, 4], [L * 0.5, 10, 20, 7.4]], f.cel(0, -9, 0, 9, "#f5f8ff", "#9aa6c6", 0.6), 3.8);
      f.line(c, [[24, -1.6], [L * 0.6, -1.2, L * 0.92, -7]], "#5d6688", 2.2);
      const wave = [[20, 7.4], [20, 3.4]]; for (let i = 0; i < 8; i++) { const u = 20 + i * 11.6, b = 3.2 - Math.pow(i / 8, 3) * 6; wave.push([u + 3, b - 3.4, u + 6, b - 0.4], [u + 9, b + 2.4, u + 11.6, b - 0.8]); }
      f.flat(c, [...wave, [L + 17, -15], [L + 11, -3, L * 0.86, 3], [L * 0.5, 9, 20, 6.6]], "#c40f35");
      if (f.mode === "ink") { c.globalAlpha = f.alpha * (0.35 + 0.65 * beat) * (o.heat > 0.05 ? 1 : 0.3); f.line(c, wave.slice(1), "#ff9aa8", 2.4); c.globalAlpha = f.alpha; }
      f.shape(c, [[-37, -4.6], [10, -4.4], [10, 4.4], [-37, 4.6]], "#e9dfcb", 3.6);                                            // hilt: ray skin under black cord
      for (let i = -34; i < 6; i += 9) f.flat(c, [[i, -4], [i + 4.6, -4], [i + 9, 4], [i + 4.4, 4]], "#241a36");
      for (let i = -34; i < 6; i += 9) f.flat(c, [[i + 4.4, -4], [i + 9, -4], [i + 4.6, 4], [i, 4]], "#241a36");
      f.shape(c, [[-41, -5.6], [-34, -5.6], [-34, 5.6], [-41, 5.6]], "#8a7a4e", 3.2);
      c.restore();
      // the guard with its eye; the eye always looks out level
      f.at(c, 18, 0, 0, () => {
        const q = []; for (let i = 0; i < 4; i++) { const b = i * Math.PI / 2 + Math.PI / 4, p = (g, d) => [Math.cos(g) * d, Math.sin(g) * d]; if (!i) q.push(p(b - Math.PI / 4, 12)); q.push([...p(b - 0.42, 19), ...p(b, 16.4)], [...p(b + 0.42, 19), ...p(b + Math.PI / 4, 12)]); }
        f.shape(c, q, "#3a3050", 3.8); f.path(c, q); if (f.mode === "ink") { c.save(); c.scale(0.82, 0.82); f.path(c, q); c.strokeStyle = "#d9a441"; c.lineWidth = 2.6; c.stroke(); c.restore(); }
      });
      f.at(c, 18, 0, -a, () => {
        const e = o.eye;
        if (e === 0) { f.line(c, [[-10, -1], [0, 6, 10, -1]], INK, 5.4); f.line(c, [[-10, -1], [0, 6, 10, -1]], "#d9a441", 2.4); return; }
        if (e < 0) { f.shape(c, [[-12, 3], [0, -17, 12, 3], [0, -6, -12, 3]], "#ffd23f", 2.6); return; }
        const h = 11.5 * e; f.shape(c, [[-11.5, 0], [0, -h * 1.5, 11.5, 0], [0, h * 1.5, -11.5, 0]], "#ffe04a", 2.6);
        if (f.mode === "ink" && e > 0.4) { const k = Math.min(1, e); dot(f, c, 2.4, 0, 5.4 * k, "#e0143c"); f.flat(c, [[2.8, -5 * k], [5, 0, 2.8, 5 * k], [0.6, 0, 2.8, -5 * k]], INK); dot(f, c, 0.4, -2.4 * k, 1.4, "#fff"); }
      });
    });
  };
  /* wide square kimono sleeve over a finished arm: g = the way it hangs */
  const sleeve = (f, c, arm, w, k, fill, lining, g) => {
    const { sh, el, h } = arm, d = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / d, (h[1] - el[1]) / d], e = [h[0] - u[0] * 9, h[1] - u[1] * 9];
    const a = [e[0] - g[0] * w * 0.7, e[1] - g[1] * w * 0.7], b = [e[0] + g[0] * k, e[1] + g[1] * k], m = [lerp(sh[0], el[0], 0.6) + g[0] * k * 0.96, lerp(sh[1], el[1], 0.6) + g[1] * k * 0.96];
    f.shape(c, [a, [e[0] + u[0] * 7, e[1] + u[1] * 7, ...b], [e[0] - u[0] * 7, e[1] - u[1] * 7, ...a]], lining, 3.6);
    f.shape(c, [[sh[0] - w, sh[1] + w * 0.8], [sh[0] - w * 1.2, sh[1] - w * 1.05, sh[0] + w * 0.3, sh[1] - w * 0.95], [el[0] - g[0] * w * 1.1, el[1] - g[1] * w * 1.1, ...a], [e[0] - u[0] * 6, e[1] - u[1] * 6, ...b], [b[0] - u[0] * 6 + g[0] * 5, b[1] - u[1] * 6 + g[1] * 5], [m[0] + g[0] * 3, m[1] + g[1] * 3, ...m], [sh[0] - w * 0.6, sh[1] + w]], fill);
    return { a, b, m };
  };

  defineFoe({
    id: "yoto", level: "n2", temper: "steady", name: "妖刀", sub: "YŌTŌ · THE CURSED BLADE", call: "IT", size: 1.1,
    intro: "Nobody wields this sword. It wears its last owner. The curse is written on the hilt in very small kanji, and nobody ever stops to read it.",
    colors: { foe: "#ff3355", deep: "#6e0a26", glow: "#ffd0d8", slab: "#2c1238", under: "#120a1c", name: "#ffe0e4" },
    palette: { robe: "#3b2b60", trim: "#c8173c", skin: "#7d68b4", helm: "#1f1734", crest: "#ff5a72", cloth: "#c8173c" },
    crest: [
      { fill: "#8c1238", d: "M50 98Q4 92 6 54 8 34 22 20 18 6 28-12 34 4 44 6L50-10 60 6Q70-2 72-16 86 4 80 22 94 36 94 56 94 92 50 98Z" },
      { fill: "#ff3355", d: "M50 92Q14 86 16 54 18 38 30 26 28 12 32 4 38 14 50 16 64 12 70 4 74 16 70 26 84 38 84 56 82 86 50 92Z" },
      { fill: "#160d1c", d: "M38 30 36-6 56-26 64-6 62 30Z" },
      { fill: "#f5f8ff", d: "M42 30 40-4 55-19V30Z" },
      { fill: "#c40f35", d: "M50 30Q46 22 51 14 46 6 51-2L55-19 60-4 58 30Z" },
      { fill: "#160d1c", d: "M50 22Q62 18 74 32 88 46 84 57 88 70 74 82 62 94 50 90 38 94 26 82 12 70 16 57 12 46 26 32 38 18 50 22Z" },
      { fill: "#443760", stroke: "#e0ac48", "stroke-width": "3", d: "M50 28Q60 24 70 36 80 48 77 57 80 68 70 78 60 88 50 85 40 88 30 78 20 68 23 57 20 48 30 36 40 24 50 28Z" },
      { fill: "#160d1c", d: "M18 57Q50 24 82 57 50 90 18 57Z" },
      { fill: "#ffe04a", d: "M24 57Q50 32 76 57 50 82 24 57Z" },
      { fill: "#e0143c", d: "M38 57A12 12 0 1 1 62 57 12 12 0 1 1 38 57Z" },
      { fill: "#160d1c", d: "M50 44Q55 57 50 70 45 57 50 44Z" },
      { fill: "#ffffff", d: "M41 52A3 3 0 1 1 47 52 3 3 0 1 1 41 52Z" },
    ],
    build: { leg: [36, 36], arm: [31, 32], spine: 50, neck: 10, chains: [[0.86, -14, 8, 11, 0.55], [0.35, -14, 8, 10, 0.4]], gap: 150, size: 1, hop: 20, drop: [30, -92, 1.7] },
    poses: {
      idle:   more({ edge: 1, drag: 0, eye: 1 }, -25, -66, 0.12, 0, 32, -82, -1.02, 2, -8, -46, -8, 0, 0),
      coil:   more({ edge: -1, drag: 0.2, eye: 0.7 }, -26, -58, 0.3, 0, -22, -66, 2.72, 6, -8, -52, -8, 0, 0),
      dash:   more({ edge: -1, drag: 1, eye: 1 }, -20, -66, 0.75, 0, 40, -112, 1.75, -40, -26, -78, -30, 0, 0),
      strike: more({ edge: -1, drag: 1, eye: 1.25 }, -24, -66, 0.7, 0, 62, -90, 0.05, -34, -16, -82, -22, 0, 0),
      follow: more({ edge: -1, drag: 0.8, eye: 1.25 }, -22, -66, 0.6, 0, 58, -108, -0.5, -30, -14, -76, -18, 0, 0),
      hit:    more({ edge: 1, drag: 0.5, eye: 1.4 }, -26, -64, -0.45, 0, 8, -104, -1.75, 4, -8, -30, -8, -62, -108),
      win:    more({ edge: 1, drag: 0, eye: 1 }, -16, -68, 0, 0, 27, -90, -1.24, 10, -8, -36, -8, -62, -94),
      fall:   more({ edge: 1, drag: 0, eye: 1 }, -18, -62, 0.1, 0, 14, -80, 0, 8, 0, -30, 0, -40, -60),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, now = calm() ? 0 : this.clock, robe = P.robe, dark = P.helm, dim = hexTint(robe, -0.42), red = P.trim, rdim = hexTint(red, -0.42), smoke = P.skin, sdim = hexTint(smoke, -0.4);
      const dying = this.state === "defeat", sink = dying ? clamp((this.t - 0.16) / 0.4, 0, 1) : 0, held = this.holds(), both = held && this.state !== "hit" && this.state !== "win";
      const world = (draw) => { c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); draw(); c.restore(); };
      // a tongue of smoke along +x with a curled end
      const wisp = (x, y, a, l, w, k, col, lite) => this.at(c, x, y, a, () => {
        const s = Math.sin(now * 3.4 + k) * w * 0.4;
        this.shape(c, [[-4, -w], [l * 0.35, -w * 1.1 + s, l * 0.62, -w * 0.3 + s], [l * 0.86, w * 0.3 + s, l, -w * 0.9 + s], [l * 1.02, w * 1.0 + s, l * 0.68, w * 0.95 + s], [l * 0.35, w * 1.1, -4, w]], col, 3.6);
        if (lite) this.flat(c, [[2, -w * 0.5], [l * 0.35, -w * 0.6 + s, l * 0.6, w * 0.1 + s], [l * 0.35, w * 0.2 + s, 2, w * 0.1]], lite);
      });
      if (dying && sink >= 1) {                                   // nothing in it any more: a heap of cloth
        const e = clamp((this.t - 0.56) / 0.2, 0, 1), up = lerp(1.7, 1, easeOut(e)), wide = lerp(0.8, 1, easeOut(e));
        world(() => { c.translate(-68, 0); c.scale(wide, up);
          const lit = hexTint(robe, 0.12), fold = tint(robe, -0.6);
          this.shape(c, [[-60, 0], [-80, -3, -78, -10], [-62, -15, -46, -14], [-30, -8, -34, 0]], dark, 3.6);                                                     // far sleeve
          this.shape(c, [[-56, 0], [-58, -14, -42, -19], [-24, -31, -4, -27], [10, -34, 26, -24], [40, -21, 46, -10], [56, -8, 58, 0]], this.cel(0, -30, 0, 0, lit, dim, 0.52));
          this.line(c, [[-34, -21], [-40, -12, -37, -3]], fold, 2.2); this.line(c, [[-6, -26], [-1, -17, -5, -11]], fold, 2.2); this.line(c, [[-22, -26], [-26, -20, -25, -15]], fold, 2.2);
          this.shape(c, [[-19, -29], [-10, -29], [-4, 0], [-15, 0]], dark, 3.2); this.line(c, [[-14.6, -28], [-9.4, -1]], P.crest, 2.4); this.shape(c, [[-13, -7], [-26, -9, -36, -2], [-24, 0, -10, 0]], red, 3);        // the sash
          this.shape(c, [[19, -28], [35, -27, 51, -5], [42, 0, 32, -1], [30, -15, 13, -19]], red, 3.2); this.shape(c, [[23, -18], [36, -14, 39, -3], [26, 0, 15, -3], [11, -12, 23, -18]], "#0c0714", 3);     // the open collar
          this.shape(c, [[-2, -13], [18, -15, 28, 0], [-4, 0]], red, 3); this.shape(c, [[-10, -16], [8, -19, 20, 0], [-12, 0]], lit, 3.4);                                    // near sleeve, empty
          dot(this, c, 2, -8, 5.6, "#e9dfcb"); dot(this, c, 2, -8, 3.6, robe); });
        if (this.mode === "ink" && !calm()) world(() => { const s = Math.sin(now * 2) * 5, k = clamp((this.t - 0.6) / 0.5, 0, 1); c.globalAlpha = this.alpha * k; this.line(c, [[-34, -16], [-26, -30, -36 + s, -44], [-46 + s, -56, -34 - s, -74]], "#9c88cc", 5); this.line(c, [[-84, -14], [-76, -26, -84 + s, -38], [-92, -48, -84 - s, -58]], smoke, 4); c.globalAlpha = this.alpha; });
        return;
      }
      if (!dying) {
        this.ribbon(c, S, 1, 24, 34, dark, tint(dark, -0.4), true);
        this.ribbon(c, S, 0, 26, 30, dim, rdim, true);
      }
      c.save();
      if (dying) { c.rotate(-r.tilt * sink); c.translate(-14 * sink, 0); c.scale(1 + 0.25 * sink, 1 - 0.62 * sink); }      // the cloth sinks straight down
      const ax = Math.cos(r.wa), ay = Math.sin(r.wa), lag = clamp(-(((this.cloth[1] || [])[3] || {}).vx || 0) * 0.02, -14, 14), hang = (() => { const k = clamp(r.drag * 0.85 + lag * 0.02, -0.3, 1), l = Math.hypot(k, 1); return [-k / l, 1 / l]; })();
      const grip = [r.wx, r.wy], w2 = both ? [r.wx - ax * 24, r.wy - ay * 24] : [r.ox, r.oy];
      // hands of smoke: a spiked back, claws closed round the hilt or spread
      const hand = (h, a, shut, col, shade) => this.at(c, h[0], h[1], a, () => {
        if (shut) {
          this.shape(c, [[-9, -5], [-5, -11, 0, -9], [8, -10, 9, -4], [10, 4, 6, 8], [-2, 10, -8, 7]], col, 3.6);
          for (const x of [-4.4, 0.4, 5]) this.line(c, [[x, -7], [x + 1.4, 0, x, 7]], shade, 2.2);
          for (const x of [-6, -0.6, 4.8]) this.shape(c, [[x - 2.4, -7], [x - 3, -15], [x + 2.6, -8]], shade, 2.6);
        } else {
          for (const k of [-0.75, -0.3, 0.12, 0.55]) this.shape(c, [[2 - k * 3, k * 9 - 3], [14, k * 20 - 3, 23, k * 26 + (k < 0 ? 4 : -2)], [12, k * 19 + 4, 2, k * 9 + 3.4]], col, 3);
          this.ball(c, 1, 0, 7.6, col, 3.6);
        }
      });
      const forearm = (arm, col) => { const d = Math.atan2(arm.h[1] - arm.el[1], arm.h[0] - arm.el[0]); wisp(arm.h[0], arm.h[1], d + Math.PI + 0.5, 24, 5, arm.h[0] * 0.01, col); };
      const far = this.arm(c, S, -10, w2, 8, 5, dark, sdim, !both && r.ox < 0 ? -1 : 1);
      if (!both && sink < 0.35) { forearm(far, sdim); hand(far.h, Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]), false, hexTint(smoke, -0.2), sdim); }
      sleeve(this, c, far, 10, 36, dark, rdim, hang);
      // kimono without feet; it frays into smoke
      this.at(c, r.hx, r.hy, 0, () => {
        const f = r.fx - r.hx, b = r.bx - r.hx, y = Math.max(r.fy, r.by) - r.hy - 6, y2 = r.by - r.hy - 6, w = (i) => Math.sin(now * 2.7 + i * 1.4) * 2.4, lean = Math.atan2(y, (f + b) / 2 - 2);
        for (const [x, l, a, k] of [[b + 2, 40, 0.5, 1], [(f + b) / 2 - 2, 34, 0.42, 2.4], [f - 8, 30, 0.3, 4]]) wisp(x, lerp(y2, y, clamp((x - b) / (f - b || 1), 0, 1)) - 16, lean + a * 0.9 + 0.3, l * 0.72, 7.5, k, sdim, smoke);
        this.shape(c, [[-13, -8], [b * 0.75 - 6, y * 0.5, b - 9 + w(0), y2 - 9], [b - 2, y2 - 17], [b + 5 + w(1), y2 - 3], [b + 12, y2 - 16], [(f + b) / 2 + 2 + w(2), (y + y2) / 2 - 1], [f - 9, y - 16], [f - 2 + w(3), y - 3], [f + 8, y - 14], [f + 6, y * 0.45, 15, -8]], this.cel(-26, 0, 26, 0, dim, "#5b4594", 0.46));
        this.line(c, [[4, 2], [lerp(6, f, 0.5) + 2, y * 0.5, f - 5, y - 18]], tint(robe, -0.62), 2); this.line(c, [[-5, 4], [lerp(-6, b, 0.5), y * 0.5, b + 8, y2 - 19]], tint(robe, -0.62), 2);
        for (const [x, q, k] of [[lerp(2, f, 0.62) - 3, y * 0.56, 1], [lerp(-6, b, 0.66) + 4, y2 * 0.68, 0.8]]) this.at(c, x, q, 0.2, () => {                                              // spider lilies, the flower of the dead
          this.line(c, [[0, 2], [2, 8, 0, 14 * k]], red, 2); for (let i = 0; i < 7; i++) { const g = -Math.PI + i * Math.PI / 6, u = Math.cos(g), v = Math.sin(g); this.line(c, [[0, 0], [u * 9 * k, v * 9 * k, u * 12 * k + v * u * 3, v * 9 * k + Math.abs(u) * 2 - 1]], P.crest, 1.9); } });
      });
      // the coat: square shoulders, and nobody inside
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-15, 4], [-20, -24, -25, -42], [-20, -54, -7, -54], [9, -56, 21, -46], [25, -26, 17, 4]], this.cel(-22, 0, 22, 0, dim, robe, 0.4));
        this.shape(c, [[-9, -54], [0, -62, 13, -53], [12, -42, 5, -34], [-6, -44, -9, -54]], rdim, 3.4);                         // collar seen from inside
        this.flat(c, [[-5, -53], [2, -58, 10, -52], [9, -44, 5, -38], [-3, -45, -5, -53]], "#0c0714");
      });
      const n = spine(3, B.spine + 3), lean = clamp(-r.drag * 0.9 - r.torso * 0.4, -1.3, 0.5), fl = (1 - sink) * (this.state === "win" ? 1.35 : 1) * (1 + 0.06 * Math.sin(now * 9));
      if (fl > 0.05) this.at(c, n[0], n[1], lean, () => { c.scale(fl, fl); const s = Math.sin(now * 6) * 2.4;            // where a head should be
        this.shape(c, [[-6, 0], [-13, -10, -8 - s, -19], [-6, -14, -4, -14], [-6, -26, 3 - s, -36], [2, -26, 7, -21], [10, -23, 10 + s, -28], [15, -12, 7, 0], [1, 5, -6, 0]], P.trim, 3.6);
        this.flat(c, [[-3, 0], [-7, -8, -2, -14], [0, -20, 2 - s, -25], [3, -16, 7, -12], [9, -4, 4, 0]], "#ff7a4a"); this.flat(c, [[-1, 0], [-3, -7, 1, -13], [6, -6, 3, 0]], "#ffe9a0"); });
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-10, -53], [-5, -42, 5, -32], [5, -8], [-1, -8], [-4, -30, -14, -48]], red, 3.2); this.shape(c, [[14, -54], [14, -42, 4, -28], [-2, -8], [6, -8], [18, -28, 19, -49]], red, 3.2);
        this.line(c, [[12, -47], [11, -40, 4, -30]], "#f1e6da", 2.6);
        this.shape(c, [[-17, -10], [18, -10], [18, 1], [-16, 1]], dark, 3.6); this.line(c, [[-16, -4.6], [17, -4.6]], P.crest, 2.6);                                                  // sash and its knot
        this.shape(c, [[4, -8], [12, -10], [16, 14], [9, 11], [5, 16]], red, 3); this.shape(c, [[2, -11], [13, -11], [12, 2], [3, 2]], red, 3);
      });
      if (this.state === "attack" && this.t > 0.18 && this.t < 0.42 && !calm()) {                                    // a red half moon, cut from below
        const z = clamp((this.t - 0.25) / 0.17, 0, 1), a1 = r.wa, a0 = lerp(2.5, a1, easeOut(z)), R = LONG + 22, low = Math.min(R, -3 - r.lift - grip[1]), o = [], q = [], m = [], M = 20;
        for (let i = 0; i <= M; i++) { const e = i / M, a = lerp(a0, a1, e), w = 46 * Math.sin(Math.PI * Math.pow(e, 1.3) * 0.86) * (1 - z * 0.5), v = Math.sin(a), y = (d) => [grip[0] + Math.cos(a) * d, grip[1] + v * d * (v > 0 ? lerp(1, low / R, Math.min(1, v * 3)) : 1)]; o.push(y(R)); q.push(y(R - w)); m.push(y(R - w * 0.42)); }
        this.flat(c, [...o, ...q.reverse()], "#a50f35"); this.flat(c, [...o, ...m.slice().reverse()], "#ff3355"); this.line(c, o.slice(4), "#ffd9de", 3);
      }
      const blink = !calm() && this.state === "idle" && (now % 3.1) < 0.13;
      if (held) cursed(this, c, r.wx, r.wy, r.wa, { edge: r.edge, drag: r.drag, eye: this.state === "win" && this.t > 0.2 ? -1 : blink ? 0.2 : r.eye, heat: this.state === "win" || this.state === "attack" ? 1.35 : 1 });
      if (both) hand(far.h, r.wa, true, hexTint(smoke, -0.24), sdim);
      const near = this.arm(c, S, 9, held ? grip : [r.hx + 26, r.hy + 6], 9, 5, robe, smoke, r.wx < spine(9, B.spine)[0] ? -1 : 1);
      const sl = sleeve(this, c, near, 11, 42, robe, red, hang);
      const mid = [lerp(sl.b[0], sl.m[0], 0.45) - hang[0] * 17, lerp(sl.b[1], sl.m[1], 0.45) - hang[1] * 17];                                                                 // the crest of a house that is gone
      if (this.mode === "ink") { dot(this, c, mid[0], mid[1], 7, "#e9dfcb"); dot(this, c, mid[0], mid[1], 4.6, robe); for (let i = 0; i < 3; i++) dot(this, c, mid[0] + Math.cos(i * 2.09 - 1.57) * 2.3, mid[1] + Math.sin(i * 2.09 - 1.57) * 2.3, 1.7, "#e9dfcb"); }
      if (sink < 0.35) forearm(near, smoke), hand(near.h, held ? r.wa : 1.2, held, smoke, sdim);
      c.restore();
    },
    weapon(c, x, y, a) {                                          // it ends up stuck in the ground
      c.save(); c.beginPath(); c.rect(-600, -600, 1200, 603); c.clip();
      cursed(this, c, x, y, a, { edge: 1, drag: 0, eye: this.t > 0.6 ? 0 : 1.3, heat: clamp(1 - this.t / 0.6, 0, 1) });
      c.restore();
      if (this.t > 0.62) { this.shape(c, [[x - 32, 3], [x - 26, -4], [x - 18, -2], [x - 12, -7], [x - 5, -2], [x + 2, 3]], "#4a3038", 3); }
    },
  });
}
