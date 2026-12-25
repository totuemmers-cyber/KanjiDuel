/* Kanji Duel — more N2 enemies: Higa, Onigawara. The place: a burning castle at night. */
"use strict";
{
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });            // poses may carry more numbers; they are blended the same way
  const lerp = (a, b, e) => a + (b - a) * e;
  const toward = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  const fading = (f, c, k, draw) => { if (f.mode !== "ink" || k <= 0) return; c.globalAlpha = f.alpha * Math.min(1, k); draw(); c.globalAlpha = f.alpha; };

  /* ===== Higa: a moth in a short kimono, more in love with the fire than is good for anyone ===== */
  /* brushes for something seen at a slant: the shape is squeezed by the matrix m, the ink line is not */
  const slant = (f, c, m) => {
    const on = (draw) => { c.save(); c.transform(...m); draw(); c.restore(); };
    const o = {
      flat: (pts, fill) => { if (f.mode === "ink") on(() => { f.path(c, pts); c.fillStyle = fill; c.fill(); }); },
      line: (pts, col, w) => { if (f.mode === "ink") { on(() => f.path(c, pts, true)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } },
      disc: (x, y, q, fill, ink) => { if (f.mode !== "ink") return; on(() => { c.beginPath(); c.arc(x, y, q, 0, Math.PI * 2); }); if (ink) { c.strokeStyle = INK; c.lineWidth = ink; c.stroke(); } c.fillStyle = fill; c.fill(); },
      shape: (pts, fill, ink = 4) => { on(() => f.path(c, pts)); c.strokeStyle = f.mode === "ink" ? INK : f.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = ink; c.stroke(); if (f.mode !== "rim") on(() => { c.fillStyle = f.mode === "ink" ? fill : "#ffffff"; c.fill(); }); },
    };
    return o;
  };
  const eyespot = (w, x, y, q) => { w.disc(x, y, q, "#ffe2b8", 2.6); w.disc(x + 0.6, y, q * 0.78, "#ff8a2e"); w.disc(x + 1.2, y, q * 0.56, INK); w.flat([[x - q * 0.2, y - q * 0.42], [x + q * 0.5, y - q * 0.5, x + q * 0.56, y + q * 0.16], [x + q * 0.24, y - q * 0.2, x - q * 0.2, y - q * 0.42]], "#ff9fc0"); };
  /* one pair on one side, root at 0,0, reaching out along +x; the edges are singed and still glow */
  const FORE = [[-2, -7], [20, -56, 64, -84], [84, -96, 95, -84], [87, -73, 88, -60], [83, -57], [84, -50], [78, -42, 78, -32], [72, -30], [72, -23], [62, -14, 54, -7], [26, 6, -2, 8]];
  const HIND = [[-2, -2], [28, -18, 58, -8], [74, 0, 70, 17], [64, 20], [66, 28], [58, 34, 57, 45], [51, 45], [50, 52], [44, 60, 46, 76], [32, 68, 28, 52], [10, 38, -2, 12]];
  const hindWing = (f, c, m, dim, glow) => {
    const w = slant(f, c, m);
    w.shape(HIND, f.cel(0, 0, 60, 30, dim ? "#8a3426" : "#a83c28", dim ? "#c25a2a" : "#f07a30", 0.36));
    w.flat([[70, 17], [64, 20], [66, 28], [58, 34, 57, 45], [51, 45], [50, 52], [44, 60, 46, 76], [32, 68, 28, 52], [36, 56, 38, 48], [44, 34, 54, 24], [62, 12, 64, -5], [73, 2, 70, 17]], "#47183a");
    w.line([[27, 48], [36, 46, 42, 34], [52, 20, 56, -6]], "#ffd9a0", 2.6);
    for (const p of [[56, -2], [52, 22], [30, 46]]) w.line([[4, 4], p], "#7c2a2c", 1.8);
    eyespot(w, 35, 15, 12);
    w.line([[69, 17], [63.4, 20.4], [65, 27], [57, 33, 56, 44], [50, 44.4], [49, 51], [43, 60, 45, 73]], glow, 2.4);
  };
  const foreWing = (f, c, m, dim, glow) => {
    const w = slant(f, c, m);
    w.shape(FORE, f.cel(4, -10, 74, -58, dim ? "#7a2c56" : "#93305e", dim ? "#b04a74" : "#e0668e", 0.4));
    w.flat([[95, -84], [87, -73, 88, -60], [83, -57], [84, -50], [78, -42, 78, -32], [72, -30], [72, -23], [62, -14, 54, -7], [46, -4], [60, -18, 64, -32], [70, -52, 74, -66], [76, -76, 70, -87], [86, -94, 95, -84]], "#47183a");
    w.line([[43, -4], [56, -18, 59, -32], [63, -50, 67, -64], [70, -76, 62, -82]], "#ffe0b4", 3.4);
    w.line([[33, -1], [46, -14, 47, -26]], "#ff9a3c", 3);
    w.flat([[-2, -7], [10, -32, 22, -46], [30, -38, 24, -22], [18, -8, 16, 3], [6, 7, -2, 8]], dim ? "#c25a2a" : "#f58a36");
    w.line([[22, -46], [30, -38, 24, -22], [18, -8, 16, 3]], "#5a1c40", 2.6);
    for (const p of [[62, -78], [66, -56], [60, -30], [42, -5]]) w.line([[3, -3], p], dim ? "#5a1c40" : "#8a2a58", 1.8);
    eyespot(w, 48, -47, 14.5);
    for (const [x, y] of [[80, -76], [77, -60], [70, -42], [63, -24]]) w.disc(x, y, 2.6, "#ffb347");
    w.line([[93, -83], [85.6, -73, 86.6, -61], [81.6, -57.6], [82.4, -50.4], [76.6, -42, 76.4, -33], [70.6, -30.6], [70.6, -24], [61, -15, 54, -8.6]], glow, 2.6);
  };
  const flame = (f, c, x, y, k, a, seed = 0) => f.at(c, x, y, a, () => {
    const w = wave(f, 9, seed) * 2.2, v = wave(f, 6.3, seed + 1) * 2;
    c.scale(k, k);
    fading(f, c, 0.22, () => dot(f, c, 0, -12, 25, "#ffb347"));
    f.shape(c, [[0, 4], [-12, 3, -11, -9], [-11, -16, -6, -22 + v], [-5, -16, -3, -17], [-3, -28, 3 + w, -38 - v], [4, -26, 8, -20], [10, -22, 10, -26 + w], [15, -9, 10, -2], [7, 4, 0, 4]], "#f0532a", 3.4);
    f.flat(c, [[0, 2], [-8, 0, -6, -9], [-2, -14, 1 + w * 0.6, -26], [3, -15, 7, -10], [8, 1, 0, 2]], "#ffb62e"); f.flat(c, [[0, 1], [-4, -1, -2, -7], [1, -9, 1, -15], [6, -3, 0, 1]], "#fff6c8");
  });
  /* arm in a wide short sleeve */
  const sleeved = (f, c, S, sx, to, w, drop, col, skin, line) => {
    const { B, spine } = S, sh = spine(sx, B.spine - 7), [l1, l2] = B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), h = toward(sh, to, Math.min(1, (l1 + l2 - 0.5) / (d || 1)));
    const el = joint(sh[0], sh[1], h[0], h[1], l1, l2, 1), g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], n = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / n, (h[1] - el[1]) / n], e = toward(el, h, 0.45);
    f.limb(c, el, h, w * 0.5, w * 0.4, skin); f.ball(c, h[0], h[1], w * 0.52, skin, 3.2);
    f.limb(c, sh, el, w, w * 0.95, col);
    const a = [e[0] - g[0] * w * 0.8, e[1] - g[1] * w * 0.8], b = [e[0] + g[0] * drop - u[0] * 3, e[1] + g[1] * drop - u[1] * 3], q = [el[0] + g[0] * drop * 0.8 - u[0] * 8, el[1] + g[1] * drop * 0.8 - u[1] * 8];
    f.shape(c, [[el[0] - g[0] * w - u[0] * 2, el[1] - g[1] * w - u[1] * 2], a, b, [(b[0] + q[0]) / 2 + g[0] * 5, (b[1] + q[1]) / 2 + g[1] * 5, q[0], q[1]], [el[0] - u[0] * w * 1.3, el[1] - u[1] * w * 1.3, el[0] - g[0] * w - u[0] * 2, el[1] - g[1] * w - u[1] * 2]], col, 3.6);
    f.line(c, [toward(a, b, 0.08), toward(a, b, 0.92)], line, 3);
    return { sh, el, h };
  };
  const DUST = [[-1.25, 62, 3.4], [-0.95, 88, 2.6], [-0.72, 54, 4], [-0.5, 96, 3], [-0.28, 70, 3.6], [-0.05, 92, 2.6], [0.16, 60, 4], [0.36, 86, 3.2], [0.6, 66, 2.8], [0.85, 80, 3.6], [1.15, 58, 2.8], [1.9, 50, 3], [2.6, 62, 2.6], [3.5, 52, 3.2], [4.3, 64, 2.8]];
  defineFoe({
    id: "higa", level: "n2", temper: "quick", name: "火蛾", sub: "HIGA · THE FLAME MOTH", call: "HER", size: 1.04,
    intro: "Other moths make do with a candle; she took the whole castle. Do go on practising your kanji by lamplight. She adores a diligent pupil.",
    colors: { foe: "#ff7aa8", deep: "#7d1f4c", glow: "#ffe0c2", slab: "#6a1840", under: "#ee7a2c", name: "#ffe6c0" },
    palette: { robe: "#43204f", trim: "#ff9a3c", skin: "#fbe3d6", helm: "#2a1634", crest: "#ffb347", cloth: "#e0668e" },
    crest: [
      { fill: "#e0668e", d: "M46 40Q20-6-16-14-22 10-10 26-14 44 2 56 20 66 46 60ZM54 40Q80-6 116-14 122 10 110 26 114 44 98 56 80 66 54 60Z" },
      { fill: "#47183a", d: "M-16-14Q-22 10-10 26-14 44 2 56L8 48Q-4 38 0 24-8 6-4-8ZM116-14Q122 10 110 26 114 44 98 56L92 48Q104 38 100 24 108 6 104-8Z" },
      { fill: "#ffe2b8", stroke: "#140d1c", "stroke-width": "2", d: "M10 14A10 10 0 1 0 10 34 10 10 0 1 0 10 14ZM90 14A10 10 0 1 0 90 34 10 10 0 1 0 90 14Z" },
      { fill: "#140d1c", d: "M10 18A6 6 0 1 0 10 30 6 6 0 1 0 10 18ZM90 18A6 6 0 1 0 90 30 6 6 0 1 0 90 18Z" },
      { fill: "#ffe8cc", stroke: "#140d1c", "stroke-width": "2", d: "M44 24Q38 6 26 0L28-6 20-3 18-11 11-6 7-13 2-7-6-9 0 0Q14 0 22 6L20 12 29 11 30 18Q38 22 40 28ZM56 24Q62 6 74 0L72-6 80-3 82-11 89-6 93-13 98-7 106-9 100 0Q86 0 78 6L80 12 71 11 70 18Q62 22 60 28Z" },
      { fill: "#ffe8cc", d: "M10 74 20 70 18 60 32 64H68L82 60 80 70 90 74 82 80 88 90 76 90 74 100H26L24 90 12 90 18 80Z" },
      { fill: "#2a1634", d: "M50 14Q80 14 80 46L78 74 64 70H36L22 74 20 46Q20 14 50 14Z" },
      { fill: "#fbe3d6", d: "M28 44Q30 26 50 26 70 26 72 44 72 66 50 82 28 66 28 44Z" },
      { fill: "#2a1634", d: "M26 46Q26 22 50 20 74 22 74 46 64 38 58 30L54 38 46 30Q38 40 26 46Z" },
      { fill: "#140d1c", d: "M28 44Q44 44 47 60 34 62 28 44ZM72 44Q56 44 53 60 66 62 72 44Z" },
      { fill: "#ff9a3c", d: "M33 48Q38 48 40 53 35 53 33 48ZM67 48Q62 48 60 53 65 53 67 48Z" },
      { fill: "#c22450", d: "M44 69Q50 72 56 69 53 75 50 75 47 75 44 69Z" },
    ],
    build: { leg: [28, 28], arm: [23, 24], spine: 40, neck: 13, chains: [], gap: 116, size: 1, hop: 20 },
    // sb, ab: spread and turn of the wings behind her (they come round to the front at the blow) · sf, af: of the wings before her
    poses: {
      idle:   more({ sb: -0.95, ab: -0.06, sf: 0.8, af: 0.08 }, -6, -72, 0.08, 0.02, 36, -102, 0, -12, -16, -30, -22, 18, -84, 0),
      coil:   more({ sb: -0.34, ab: 0.22, sf: 0.3, af: -0.16 }, -20, -62, -0.22, 0.2, 4, -84, 0, -6, -14, -26, -18, 10, -90, 0),
      dash:   more({ sb: -0.5, ab: -0.35, sf: 0.42, af: -0.1 }, 0, -76, 0.6, -0.3, 30, -90, 0, -36, -34, -50, -40, 22, -80, 0),
      strike: more({ sb: 1, ab: 0.98, sf: 1.02, af: 0.3 }, 4, -70, 0.42, -0.2, 58, -92, 0, -28, -20, -44, -28, 56, -104, 0),
      follow: more({ sb: 1, ab: 0.72, sf: 1.02, af: 0.52 }, 4, -68, 0.48, -0.22, 58, -86, 0, -28, -20, -44, -28, 56, -96, 0),
      hit:    more({ sb: -0.62, ab: -0.5, sf: 0.95, af: -0.35 }, -18, -70, -0.42, -0.25, 14, -112, 0, 6, -14, -10, -22, 26, -92, 0),
      win:    more({ sb: -1.04, ab: 0.1, sf: 0.98, af: -0.1 }, -6, -78, -0.04, -0.06, 30, -128, 0, -10, -20, -26, -28, 14, -86, 0),
      fall:   more({ sb: -1, ab: 0, sf: 0.95, af: 0 }, 2, -64, 0.04, 0.1, 20, -72, 0, 8, -14, -4, -16, 26, -104, 0),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, robe = P.robe, dark = hexTint(robe, -0.4), fur = "#fff0dc", down = this.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0, t = this.t, hurt = this.state === "hit" || !this.holds();
      const free = this.state === "attack" ? clamp(Math.max(1 - t / 0.07, 1 - (this.dur - t) / 0.2), 0, 1) : 1 - down, flap = (q) => (calm() ? 0 : Math.sin(this.clock * 2.6 + q + 0.5 * Math.sin(this.clock * 2.6 + q))) * free, beat = flap(2.4), late = flap(1.7), glow = down > 0.9 ? "#8a4a3a" : wave(this, 5) > 0 ? "#ff9a2e" : "#ffc04a";
      const fwd = clamp(r.sb, 0, 1), root = spine(-3, 33);
      /* wings: matrix from turn, spread and height; on the ground they lie flat in the ground's frame */
      const wing = (s, a, back) => [foreWing, hindWing].map((draw, i) => {
        const b = i ? late : beat, sx = lerp(s * (0.93 - 0.2 * b) * (i ? 0.96 : 1), back ? -0.98 : 1.12, down), sy = lerp(1, i ? 0.3 : back ? 0.62 : 0.5, down);
        const q = lerp(a + (s < 0 ? 1 : -1) * b * 0.15 + (i ? (s < 0 ? -0.04 : 0.02) : 0), (back ? (i ? 0.02 : -0.16) : i ? -0.04 : 0.1) - r.tilt, down), k = Math.cos(q), n = Math.sin(q);
        return () => draw(this, c, [k * sx, n * sx, -n * sy, k * sy, root[0], root[1] + (back ? 9 * fwd : 0)], !back, glow);
      });
      const [farFore, farHind] = wing(r.sf, r.af, false), [nearFore, nearHind] = wing(r.sb, r.ab, true), front = r.sb > 0.02;
      farHind(); farFore(); if (!front) { nearHind(); nearFore(); }
      // scales sift down from the wings
      if (!calm() && free > 0.9) [[-70, 0], [-44, 0.37], [48, 0.66], [66, 0.2]].forEach(([x, q], i) => {
        const e = (this.clock * 0.22 + q) % 1; fading(this, c, Math.sin(e * Math.PI) * 1.4, () => dot(this, c, x + Math.sin(e * 9 + i) * 5, -120 + e * 110, 2.2, i % 2 ? "#ffd48a" : "#ff9fc0"));
      });
      // striped abdomen of an insect below the kimono
      this.at(c, r.hx - 6, r.hy + 2, 0.5 + r.torso * 0.6 + (down ? -0.62 * down : wave(this, 2.6) * 0.04), () => {
        this.shape(c, [[-11, -4], [-17, 16, -10, 34], [-4, 46, 0, 48], [6, 44, 10, 33], [16, 14, 11, -4]], this.cel(-14, 0, 14, 0, "#b9647c", "#ffd9c0", 0.4), 3.8);
        for (const y of [12, 22, 31]) this.shape(c, [[-13 + (y - 12) * 0.16, y], [0, y + 6, 13 - (y - 12) * 0.16, y], [12.6 - (y - 12) * 0.18, y + 4.4], [0, y + 10, -12.6 + (y - 12) * 0.18, y + 4.4]], "#5a1f45", 2);
      });
      const leg = (fx, fy, col, side) => {
        const hip = [r.hx + side * 5, r.hy + 4], kn = joint(hip[0], hip[1], fx, fy, B.leg[0], B.leg[1], -1), a = Math.atan2(fy - kn[1], fx - kn[0]);
        this.at(c, fx, fy, a, () => this.shape(c, [[-3, -3], [5, -4], [15, 1], [6, 3.6], [-3, 3]], col, 3));                // pointed foot
        this.limb(c, kn, [fx, fy], 4.4, 3, col, 1.2); this.limb(c, hip, kn, 6.6, 4.4, col);
        const p = toward(kn, [fx, fy], 0.3), q = toward(kn, [fx, fy], 0.62);
        for (const [m, w] of [[p, 4.2], [q, 3.6]]) this.at(c, m[0], m[1], a, () => this.flat(c, [[-2, -w], [2.4, -w], [2.4, w], [-2, w]], P.trim));
      };
      const lit = this.state !== "attack" && this.state !== "hit" && this.holds();
      sleeved(this, c, S, -5, [r.ox, r.oy], 7.4, 17, dark, "#d9a8a6", tint(P.trim, -0.35));
      leg(r.bx, r.by, "#3a2140", -1); leg(r.fx, r.fy, "#57305f", 1);
      this.at(c, r.hx, r.hy, r.torso, () => {
        // short kimono, its hem still smouldering
        this.shape(c, [[-13, -8], [-18, 8, -22, 20], [-10, 27, 2, 25], [12, 26, 21, 18], [18, 4, 13, -8]], this.cel(-20, 0, 20, 0, dark, robe, 0.42));
        this.line(c, [[-20, 17], [-10, 23.6, 2, 21.6], [12, 22.6, 19, 15.4]], P.trim, 3.2);
        this.line(c, [[4, -4], [9, 10, 6, 23]], INK, 2.2);
        this.shape(c, [[-13, -3], [-16, -20, -13, -35], [0, -42, 12, -35], [17, -20, 13, -3]], this.cel(-15, 0, 16, 0, dark, robe, 0.42));
        this.flat(c, [[1, -36], [11, -34], [10, -24], [6, -18]], P.skin); this.line(c, [[-3, -36], [7, -15]], P.trim, 3); this.line(c, [[13, -33], [6, -16]], P.trim, 3);
        this.shape(c, [[-14.5, -14], [15, -14], [14.6, -2], [-14, -2]], this.cel(-14, 0, 15, 0, "#b9502a", "#ff9a3c", 0.4), 3.4);
        this.line(c, [[-13.6, -8], [14, -8]], fur, 2.6);
        this.shape(c, [[4, -8], [-3, -15], [-3, -2]], "#e0668e", 2.4); this.shape(c, [[6, -8], [14, -15], [14, -2]], "#e0668e", 2.4); this.ball(c, 5, -8, 3, fur, 2.2);
      });
      // antennae like combs
      const ha = r.torso * 0.35 + r.head, plume = (x, y, a, k, col, rib) => this.at(c, x, y, a, () => {
        c.scale(k, 1); const q = (u) => [u * u * 26, -u * 46 + u * u * 9], L = [], Q = [];             // q: the quill, bent outwards
        for (let i = 1; i <= 7; i++) { const m = q(i / 8), l = [5, 8, 9.4, 9.4, 8.4, 6.6, 4.4][i - 1], n = q((i - 0.35) / 8); L.push([n[0] - 3.4, n[1]], [m[0] - l * 0.8, m[1] - l * 0.75]); Q.unshift([m[0] + l * 1.05, m[1] - l * 0.12], [n[0] + 3, n[1] + 1.4]); }
        this.shape(c, [[-1.6, 0], ...L, q(1.06), ...Q, [2, 0]], col, 3.2);
        this.line(c, [[0, -1], [q(0.5)[0] - 3, q(0.5)[1] - 1, ...q(0.96)]], rib, 2.4);
      });
      const tw = wave(this, 1.9) * 0.05 + (Math.sin(this.clock * 0.9) > 0.8 ? wave(this, 17) * 0.06 : 0) - down * 0.25;
      this.at(c, S.head[0] + 3, S.head[1], ha, () => {
        plume(11, -14, 0.34 - tw + down * 0.2, 1, hexTint(fur, -0.2), "#b9647c");
        // bob of dark hair
        this.shape(c, [[-7, 15], [-20, 14, -21, 8], [-22, -22, 1, -22], [19, -21, 17, -2], [17, 8, 12, 13]], this.cel(-20, 0, 14, 0, "#170b20", P.helm, 0.4));
      });
      const near = sleeved(this, c, S, 6, [r.wx, r.wy], 8, 20 - down * 9, robe, P.skin, P.trim);
      // fur collar
      this.at(c, S.neck[0] + 1, S.neck[1] + 1, r.torso * 0.8, () => {
        this.shape(c, [[-9, -10], [-20, -13], [-19, -6], [-29, -3], [-21, 3], [-28, 11], [-17, 11], [-17, 20], [-7, 15], [-2, 24], [4, 16], [12, 21], [14, 12], [23, 13], [19, 4], [26, -1], [17, -5], [17, -11], [5, -6]], this.cel(-28, 4, 24, -4, "#d58f98", fur, 0.32), 3.6);
        for (const [x, y] of [[-14, 1], [-9, 8], [-1, 11], [7, 10], [14, 4]]) this.line(c, [[x, y - 3], [x + 1, y + 3]], "#d99a9c", 2);
      });
      this.at(c, S.head[0] + 3, S.head[1], ha, () => {
        this.shape(c, [[-9, -9], [2, -17, 14, -10], [18, -2, 15, 6], [12, 13, 6, 16], [-3, 14, -8, 6]], this.cel(-9, 0, 17, 0, "#dba4ac", P.skin, 0.3), 3.2);
        // black almond eyes without any white
        const eye = (pts, g) => { this.flat(c, pts, INK); this.flat(c, g, "#ff9a3c"); };
        if (hurt) { this.line(c, [[-5, -1], [0, 4, 5, 2]], INK, 2.8); this.line(c, [[10, 2], [13.4, 4, 16.4, -1]], INK, 2.8); }
        else {
          eye([[-7, -7], [4, -7, 7, 4], [-2, 6.6, -7, -7]], [[-4.4, -5], [-0.6, -5, 0.6, -2.4], [-2.2, -2.4, -4.4, -5]]);
          eye([[18, -7], [11.6, -6, 10.4, 4], [16.8, 5.4, 18, -7]], [[16.6, -5], [14, -4.6, 13.4, -2.2], [15.6, -2.4, 16.6, -5]]);
        }
        this.flat(c, [[-5, 6.6], [-2, 5, 1, 7], [-2, 9.4, -5, 6.6]], "#ff9fa8");
        if (this.state === "win" || this.state === "attack") this.shape(c, [[4.6, 8.4], [9, 10, 13.4, 8], [12, 13.6, 8.6, 13.4], [5.6, 13, 4.6, 8.4]], "#a01c40", 2);
        else this.flat(c, [[5.6, 9.4], [9, 10.4, 12.6, 9], [10.6, 12.6, 9, 12.4], [7, 12.4, 5.6, 9.4]], "#c22450");
        // fringe, side lock
        this.shape(c, [[-11, 12], [-15, 0, -12, -12], [-6, -22, 6, -20], [16, -19, 17.6, -5], [14, -9, 12.4, -12], [10, -7, 7, -6], [7, -10, 5, -13], [0, -7, -7, -5], [-8, 4, -6, 13]], this.cel(-14, 0, 8, 0, "#170b20", P.helm, 0.36), 3);
        this.line(c, [[-12, -10], [-6, -18, 3, -17]], "#7a4a8a", 2.4);
        plume(-2, -18, -0.42 + tw + down * 0.75, -1, fur, "#d9708e");
      });
      if (lit) flame(this, c, near.h[0] + 2, near.h[1] - 9, this.state === "win" ? 0.86 : 0.62, 0.04);
      if (down > 0.95) { const s = wave(this, 2) * 4; this.at(c, near.h[0], near.h[1], -r.tilt, () => this.line(c, [[4, -10], [10, -18, 3 + s, -26], [-4 + s, -34, 3 - s, -42]], "#cdb6ba", 3.6)); }
      if (front) { nearHind(); nearFore(); }
      // the clap: a burst of burning scales
      if (this.state === "attack" && t > 0.215 && t < 0.62 && !calm()) {
        const e = clamp((t - 0.215) / 0.4, 0, 1), out = 0.3 + 0.7 * (1 - (1 - e) * (1 - e)), x = root[0] + 92, y = root[1] + 2;
        fading(this, c, 1.5 - e * 3.4, () => { const pts = []; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, q = (i % 2 ? 0.5 : 1) * (18 + out * 46) * (i % 4 ? 0.8 : 1); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } this.flat(c, pts, "#ffb347"); this.flat(c, pts.map((p) => toward([x, y], p, 0.6)), "#fff2c4"); });
        DUST.forEach(([a, d, q], i) => fading(this, c, 1.9 - e * 2, () => {
          const px = x + Math.cos(a) * d * out, py = y + Math.sin(a) * d * out + e * e * 26, s = q * (1.5 - e * 0.7);
          this.at(c, px, py, a + e * 4, () => { this.path(c, [[-s * 1.5, 0], [0, -s], [s * 1.5, 0], [0, s]]); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); c.fillStyle = ["#ffd45a", "#ff7aa8", "#ff8a2e"][i % 3]; c.fill(); });
        }));
      }
    },
  });

  /* ===== Onigawara: the scowl from the ridge of the roof, with the rest of the roof for a body ===== */
  /* three commas chasing each other, the crest that keeps fire away (it did not) */
  const tomoe = (f, c, q, col) => { if (f.mode === "ink") for (let i = 0; i < 3; i++) f.at(c, 0, 0, i * Math.PI * 2 / 3 + 0.4, () => {
    dot(f, c, 0, -q * 0.46, q * 0.3, col); f.flat(c, [[q * 0.28, -q * 0.5], [q * 0.44, -q * 0.02, q * 0.02, q * 0.02 - q * 0.1], [q * 0.16, -q * 0.2, -q * 0.1, -q * 0.2]], col); }); };
  const endTile = (f, c, x, y, q, a = 0, ink = 3.6) => f.at(c, x, y, a, () => {
    f.ball(c, 0, 0, q, f.cel(-12, -6, 12, 6, "#8fb0c4", "#5d7a93", 0.55), ink);
    if (f.mode === "ink") { c.beginPath(); c.arc(0, 0, q * 0.74, 0, Math.PI * 2); c.strokeStyle = "#34435a"; c.lineWidth = q > 12 ? 2.4 : 1.8; c.stroke(); }
    tomoe(f, c, q * 0.78, "#2c384e");
  });
  /* a limb of curved tiles, one tucked under the other; embers show in the joints */
  const pipe = (f, c, a, b, w0, w1, n, light, dark, hot) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = L / n;
    f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      for (let i = n - 1; i >= 0; i--) {
        const w = lerp(w0, w1, i / n), x = i * s, e = x + s + 2.5;
        f.shape(c, [[x - 2, -w * 0.84], [e - 3, -w * 1.06], [e, -w * 0.9], [e + 1, 0], [e, w * 0.9], [e - 3, w * 1.06], [x - 2, w * 0.84]], f.cel(0, -w0, 0, w0, light, dark, 0.5), 3.8);
        if (i < n - 1 || hot) f.line(c, [[e - 1, -w * 0.7], [e, 0], [e - 1, w * 0.7]], hot || "#2c384e", 2.6);
      }
    });
  };
  const SHARD = [[-2.7, 70, 5], [-2.2, 92, 4], [-1.8, 74, 6], [-1.35, 100, 4.4], [-1, 78, 5.4], [-0.6, 96, 4], [-0.2, 72, 5], [0.3, 84, 4.4], [2.9, 82, 4], [-2.45, 48, 3.4], [-1.1, 50, 3.6]];
  defineFoe({
    id: "onigawara", level: "n2", temper: "heavy", name: "鬼瓦", sub: "ONIGAWARA · THE ROOF DEMON", call: "IT", size: 1.06,
    intro: "Four centuries it scowled bad luck off this roof. Now the roof is gone, and it has come down to scowl at your handwriting. With both fists.",
    colors: { foe: "#6fa8c9", deep: "#274860", glow: "#d6efff", slab: "#22384c", under: "#e8702a", name: "#e4f4ff" },
    palette: { robe: "#7596ac", trim: "#a9c9da", skin: "#7596ac", helm: "#3a4a62", crest: "#ff9a2e", cloth: "#4d6379" },
    crest: [
      { fill: "#3a4a62", stroke: "#140d1c", "stroke-width": "3", d: "M14 14A11 11 0 1 0 4 32 11 11 0 1 0 2 52 11 11 0 1 0 8 72 11 11 0 1 0 24 88H76A11 11 0 1 0 92 72 11 11 0 1 0 98 52 11 11 0 1 0 96 32 11 11 0 1 0 86 14Z" },
      { fill: "#c4dce8", stroke: "#140d1c", "stroke-width": "3", d: "M20 16 14-14 28-8 42 12ZM80 16 86-14 72-8 58 12Z" },
      { fill: "#7ea3ba", stroke: "#140d1c", "stroke-width": "3", d: "M22 10H78L90 24 92 56 82 82 66 92H34L18 82 8 56 10 24Z" },
      { fill: "#3f536b", d: "M50 10H78L90 24 92 56 82 82 66 92H50Z", opacity: ".55" },
      { fill: "#140d1c", d: "M14 36 44 46 48 58 24 56ZM86 36 56 46 52 58 76 56Z" },
      { fill: "#ff9a2e", d: "M20 42 42 49 44 55 26 53ZM80 42 58 49 56 55 74 53Z" },
      { fill: "#ffe27a", d: "M31 46 38 48 38 53 32 52ZM69 46 62 48 62 53 68 52Z" },
      { fill: "#c4dce8", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 38 36 26 14 26 10 36 30 40 48 50ZM50 38 64 26 86 26 90 36 70 40 52 50Z" },
      { fill: "#a9c9da", stroke: "#140d1c", "stroke-width": "2.4", d: "M44 48H56L62 60 70 66 64 70H36L30 66 38 60Z" },
      { fill: "#5a1a12", stroke: "#140d1c", "stroke-width": "2.4", d: "M22 80 32 72H68L78 80 74 90 64 86H36L26 90Z" },
      { fill: "#eef6fa", d: "M34 73 41 73 37 84ZM59 73 66 73 63 84ZM44 73H49V79H44ZM51 73H56V79H51Z" },
    ],
    build: { leg: [18, 19], arm: [31, 31], spine: 74, neck: 6, chains: [], gap: 138, size: 1.04, hop: 16 },
    // jaw: how far the mouth is open
    poses: {
      idle:   more({ jaw: 0 }, -8, -36, 0.02, 0, 74, -46, -0.9, 30, 0, -40, 0, -70, -34, 0),
      coil:   more({ jaw: 0.3 }, -18, -32, -0.14, 0, 16, -132, -1.45, 28, 0, -46, 0, -76, -60, 0),
      dash:   more({ jaw: 0.8 }, 6, -42, 0.02, 0, 34, -162, -1.7, 40, -14, -40, -10, -66, -96, 0),
      strike: more({ jaw: 1 }, 12, -38, 0.17, 0, 88, -70, 0.42, 50, 0, -40, 0, -58, -92, 0),
      follow: more({ jaw: 1 }, 12, -36, 0.2, 0, 86, -58, 0.62, 50, 0, -40, 0, -56, -84, 0),
      hit:    more({ jaw: 0.7 }, -20, -37, -0.24, 0, 46, -96, -0.9, 26, -5, -44, 0, -84, -88, 0),
      win:    more({ jaw: 1 }, -6, -38, -0.05, 0, 62, -122, -0.9, 32, 0, -42, 0, -72, -104, 0),
      fall:   more({ jaw: 0.4 }, -14, -24, -0.1, 0, 60, -40, 0, 34, 0, -44, 0, -76, -30, 0),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, clay = P.skin, light = P.trim, dim = hexTint(clay, -0.42), far = hexTint(clay, -0.26), farDim = hexTint(clay, -0.56), t = this.t, defeat = this.state === "defeat", hurt = this.state === "hit" || defeat;
      const fl = calm() ? 0 : Math.floor(this.clock * 7) % 3, hot = defeat && t > 0.6 ? "#54303a" : ["#ff8a2e", "#ffa63c", "#ff7420"][fl];
      c.save();
      const e = defeat ? clamp((t - 0.3) / 0.5, 0, 1) : 0, d = e * e;                      // clay does not fall over, it falls to pieces
      if (defeat) { c.rotate(-r.tilt); c.translate(-26 * d, -r.lift); }
      const go = (p, q) => (d ? toward(p, q, d) : p);
      const leg = (fx, fy, side, a, b, q0, q1) => {
        const hip = go([r.hx + side * 27, r.hy - 2], q0), f = go([fx, fy - 9], q1);
        if (d < 0.4) this.shape(c, [[fx - 15, fy - 9], [fx - 17, fy], [fx + 20, fy], [fx + 21, fy - 6], [fx + 12, fy - 13], [fx - 8, fy - 14]], a);
        if (d < 0.4) for (const x of [6, 13]) this.line(c, [[fx + x, fy - 1], [fx + x - 1, fy - 7]], INK, 2.2);
        pipe(this, c, hip, f, 17, 15, 2, a, b, hot);
      };
      leg(r.bx, r.by, -1, far, farDim, [-70, -10], [-104, -9]); leg(r.fx, r.fy, 1, clay, dim, [58, -11], [90, -10]);
      const arm = (sx, to, a, b, q) => {
        const s0 = spine(sx, B.spine - 15), dd = Math.hypot(to[0] - s0[0], to[1] - s0[1]), h0 = toward(s0, to, Math.min(1, 61 / (dd || 1))), k0 = joint(s0[0], s0[1], h0[0], h0[1], B.arm[0], B.arm[1], sx > 0 ? 1 : -1);
        const sh = go(s0, q[0]), el = go(k0, q[1]), h = go(h0, q[2]), v = Math.atan2(h[1] - el[1], h[0] - el[0]);
        return { sh, el, h, draw: (grip) => {
          pipe(this, c, sh, el, 13, 11, 2, a, b, hot); pipe(this, c, el, h, 12.5, 14.5, 2, a, b, hot);
          this.at(c, h[0], h[1], grip === undefined ? v : grip, () => {                             // a square clay fist, one corner chipped
            this.shape(c, [[-10, -11], [4, -14], [13, -11], [15, -4], [14, 8], [9, 13], [-7, 12], [-12, 5]], this.cel(-6, -12, 6, 12, a, b, 0.5), 4);
            for (const y of [-5.4, 1, 7]) this.line(c, [[4, y], [13, y]], INK, 2.2);
            this.line(c, [[-7, -8], [2, -10.4]], tint(a, 0.4), 2.2);
          });
          this.at(c, sh[0], sh[1], (Math.atan2(el[1] - sh[1], el[0] - sh[0]) - Math.PI / 2) * 0.55, () => {                    // shoulder: two curved tiles and an end tile
            for (const y of [10, 0]) this.shape(c, [[-18, y - 8], [0, y - 16, 18, y - 8], [20, y + 6], [15, y + 9], [0, y + 3, -15, y + 9], [-20, y + 6]], this.cel(-18, 0, 18, 0, sx > 0 ? b : farDim, a, 0.36), 3.8);
          });
          endTile(this, c, sh[0], sh[1] - 7, 12.5, 0.2);
        } };
      };
      const back = arm(-54, [r.ox, r.oy], far, farDim, [[-88, -24], [-62, -34], [-30, -14]]), near = arm(60, [r.wx, r.wy], clay, dim, [[64, -26], [44, -16], [84, -16]]);
      // body: rows of roof tiles, the eave for a belt
      const roof = () => this.at(c, ...go([r.hx, r.hy], [-10, -8]), r.torso * (1 - d), () => {
        c.scale(1 + d * 0.16, 1 - d * 0.5);
        this.shape(c, [[-54, 4], [-60, -40, -44, -78], [-28, -98, 2, -98], [36, -96, 46, -76], [60, -40, 52, 4]], this.cel(-56, 0, 54, 0, "#2f3c52", P.cloth, 0.4), 4.4);
        this.shape(c, [[-50, -101], [40, -101], [43, -90], [-53, -90]], this.cel(-50, 0, 42, 0, "#2f3c52", dim, 0.4), 3.6);                 // ridge
        this.shape(c, [[-42, -109], [32, -109], [35, -99], [-45, -99]], this.cel(-44, 0, 34, 0, dim, light, 0.4), 3.6);
        [[-14, -66, 3], [-34, -63, 3], [-54, -58, 3], [-74, -48, 2]].forEach(([y, x, n], j) => { for (let i = 0; i < n; i++) { const q = x + i * 16 + (j % 2) * 3;
          this.shape(c, [[q, y - 4], [q + 16, y - 4], [q + 16.6, y + 14], [q + 8, y + 23, q - 0.6, y + 14]], i ? dim : farDim, 3); this.line(c, [[q + 4, y + 1], [q + 4, y + 12]], i ? clay : far, 2.2); } });
        for (const y of [-60, -40, -20]) this.shape(c, [[42, y - 4], [54, y - 2], [57, y + 14], [49, y + 21, 42, y + 14]], clay, 3);
        this.shape(c, [[-60, -3], [56, -3], [60, 7], [-64, 7]], this.cel(-60, 0, 58, 0, dim, light, 0.4), 3.8);
      });
      const eave = () => { for (let i = 0; i < 7; i++) { const p = go([r.hx + Math.cos(r.torso) * (-55 + i * 18) - Math.sin(r.torso) * 12, r.hy + Math.sin(r.torso) * (-55 + i * 18) + Math.cos(r.torso) * 12], [[-118, -9], [-86, -8], [-52, -8], [-14, -8], [24, -8], [52, -8], [106, -9]][i]); endTile(this, c, p[0], p[1], 9.4, i * 0.7 + d * (i % 2 ? 5 : -4), 3.2); } };
      /* the round tile on the crown; it tears it off to strike and puts it back afterwards */
      const crown = spine(-6, 93), ca = -1.02 + r.torso, held = this.state === "attack" ? clamp(Math.min((t - 0.05) / 0.04, (this.dur - 0.02 - t) / 0.2), 0, 1) : 0;
      const tp = d ? toward(crown, [-104, -12], d) : toward(crown, near.h, held), ta = d ? lerp(ca, 0.03 + 6.28, d) : lerp(ca, r.wa, held);
      if (held < 0.5 && !d) club(this, c, tp[0], tp[1], ta);
      const faceAt = d ? [lerp(spine(5, 50)[0], -26, d), lerp(spine(5, 50)[1], -56, d) - Math.sin(e * Math.PI) * 10, lerp(r.torso, -0.62, d)] : [...spine(5, 50), r.torso];
      roof(); if (defeat && d) { back.draw(); eave(); } else eave();
      this.at(c, ...faceAt, () => face(this, c, { clay, light, dim, hot, hurt, cold: defeat && t > 0.6, jaw: r.jaw, crack: defeat ? clamp((t - 0.2) / 0.2, 0, 1) : 0 }));
      if (!(defeat && d)) back.draw();
      // the blow: a flash behind the tile, shards in front of everything
      const since = this.state === "attack" ? t - 0.215 : defeat ? t - 0.7 : -1, burst = since > 0 && (defeat || since < 0.42 && !calm()), k = clamp(since / 0.42, 0, 1), out = 0.22 + 0.78 * (1 - (1 - k) * (1 - k));
      const x = defeat ? -10 : r.wx + Math.cos(r.wa) * 54, y = defeat ? -16 : r.wy + Math.sin(r.wa) * 54;
      if (burst && !defeat) fading(this, c, 1.6 - k * 5, () => { const pts = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.2, q = (i % 2 ? 0.46 : 1) * (30 + out * 40); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } this.flat(c, pts, "#ff9a2e"); this.flat(c, pts.map((p) => toward([x, y], p, 0.6)), "#fff2c4"); });
      if (!d && held >= 0.5) club(this, c, tp[0], tp[1], ta);
      near.draw(held > 0.5 ? r.wa + 1.57 : undefined);
      if (d) club(this, c, tp[0], tp[1], ta);
      // embers out of the joints
      if (!calm() && !defeat) [[-46, 0], [-20, 0.4], [40, 0.72], [58, 0.2]].forEach(([x, q], i) => { const k = (this.clock * 0.42 + q) % 1; fading(this, c, Math.sin(k * Math.PI) * 1.5, () => dot(this, c, r.hx + x + Math.sin(k * 7 + i) * 5, r.hy - 40 - k * 90, 2.4 - k, i % 2 ? "#ffd45a" : "#ff8a2e")); });
      // shards
      if (burst) {
        SHARD.forEach(([a, l, q], i) => fading(this, c, defeat ? 1 : 2 - k * 2, () => this.at(c, x + Math.cos(a) * l * out * (defeat ? 1.2 : 1), Math.min(-3, y + Math.sin(a) * l * out * (defeat ? 0.6 : 1) + k * k * 70), a + k * 9, () => { this.path(c, [[-q * 1.4, -q * 0.6], [q * 0.6, -q], [q * 1.3, q * 0.4], [-q * 0.3, q]]); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = i % 3 ? clay : light; c.fill(); })));
      }
      c.restore();
    },
  });
  /* long round tile with the crest on its end */
  const club = (f, c, x, y, a) => f.at(c, x, y, a, () => {
    f.shape(c, [[-12, -8], [40, -10.5], [40, 10.5], [-12, 8]], f.cel(0, -9, 0, 9, "#8fb0c4", "#4a5f78", 0.5), 4);
    f.line(c, [[8, -8], [8, 8]], "#2c384e", 2.4); f.line(c, [[-6, -5], [34, -7]], "#c4dce8", 2);
    endTile(f, c, 48, 0, 17, 0, 4);
  });
  /* the face: hard clay, middle at 0,0 */
  const face = (f, c, o) => {
    const { clay, light, dim, hot, jaw } = o, j = jaw * 9, pale = tint(light, 0.35);
    const horn = (x, k, col) => f.shape(c, [[x - 10, -36], [x - 9 + k * 4, -52], [x + k * 13, -66], [x + 7 + k * 7, -50], [x + 11, -36]], f.cel(-8, -66, 6, -36, col, "#8d7f7a", 0.6), 4);
    horn(-22, -1, "#d8d2c4"); horn(28, 1, "#fff3dc");
    // curls of clay round the edge
    for (const [x, y, q, s] of [[-42, -32, 9, 0], [-49, -13, 11, 0], [-49, 9, 11.5, 0], [-42, 30, 11.5, 0], [-24, 45 + j, 10.5, 0], [48, -28, 8.5, 1], [53, -9, 10, 1], [53, 11, 10.5, 1], [47, 30, 10.5, 1], [32, 45 + j, 10, 1]]) {
      f.ball(c, x, y, q, s ? clay : dim, 3.6);
      const u = s ? 1 : -1; f.line(c, [[x - u * q * 0.7, y + q * 0.3], [x - u * q * 0.2, y - q * 0.9, x + u * q * 0.45, y - q * 0.2], [x + u * q * 0.5, y + q * 0.6, x - u * q * 0.05, y + q * 0.3]], s ? "#34435a" : "#1f2a3c", 2.4);
    }
    // jaw, then the slab over it
    f.shape(c, [[-26, 22 + j], [34, 22 + j], [38, 34 + j], [26, 47 + j], [-16, 47 + j], [-31, 34 + j]], f.cel(-30, 0, 38, 0, dim, clay, 0.34));
    f.shape(c, [[-38, -30], [-25, -43], [-4, -43], [0, -39], [5, -43], [32, -43], [45, -30], [47, 2], [43, 24], [36, 30], [-28, 30], [-38, 22], [-42, 0]], f.cel(-42, 0, 47, 0, dim, clay, 0.32), 4.4);
    f.flat(c, [[33, -41], [43.4, -29], [45, 2], [41, 22], [36, 14], [38, -16]], light);
    f.line(c, [[-17, -36], [4, -30], [25, -36]], "#34435a", 2.6); f.line(c, [[-12, -30], [4, -25], [20, -30]], "#34435a", 2.4);
    // eyes deep under the brows
    for (const k of [-1, 1]) {
      const X = (x) => 4 + k * x * (k > 0 ? 0.98 : 1.02), P = (l) => l.map(([x, y]) => [X(x), y]);
      f.flat(c, P([[36, -17], [10, -11], [5, 1], [20, 7], [35, -1]]), INK);
      if (o.hurt) f.line(c, P([[12, 0], [22, -5], [31, -2]]), o.cold ? "#6d8296" : hot, 3.4);
      else { f.flat(c, P([[32, -12], [12, -7], [9, 0], [20, 4], [31, -3]]), hot); f.flat(c, P([[25, -8], [15, -5], [14, 0], [20, 1.6], [25, -2]]), "#ffe88a"); }
      f.line(c, P([[34, 6], [26, 11], [22, 18]]), "#34435a", 2.4);
      f.shape(c, P([[3, -7], [3, -19], [16, -28], [36, -29], [44, -20], [38, -14], [22, -15]]), k > 0 ? light : clay, 3.6);
      f.line(c, P([[12, -21], [22, -24], [35, -24]]), k > 0 ? pale : light, 2.2);
    }
    // flat nose
    f.shape(c, [[-3, -9], [11, -9], [14, 4], [24, 9], [22, 16], [-14, 16], [-16, 9], [-6, 4]], f.cel(-14, 0, 22, 0, clay, light, 0.4), 3.6);
    f.flat(c, [[-11, 14.6], [-6, 9.6], [0, 14.6]], INK); f.flat(c, [[8, 14.6], [14, 9.6], [19, 14.6]], INK);
    // square scowl with fangs, fire behind it
    f.shape(c, [[-30, 29], [-21, 20], [29, 20], [38, 29], [35, 37 + j], [28, 34 + j], [-20, 34 + j], [-27, 37 + j]], o.cold ? "#241a28" : "#7a1f12", 3.6);
    if (!o.cold) f.flat(c, [[-18, 32 + j], [-6, 28 + j * 0.6], [4, 31 + j * 0.6], [14, 27 + j * 0.6], [27, 32 + j]], hot);
    for (const x of [-9, -1, 7, 15]) f.flat(c, [[x - 2.8, 21], [x + 3.4, 21], [x + 3, 27], [x - 2.4, 27]], "#e6f0f4");
    f.shape(c, [[-20, 20.6], [-11, 20.6], [-16, 33 + j * 0.3]], "#f6f1e2", 2.6); f.shape(c, [[19, 20.6], [28, 20.6], [25, 33 + j * 0.3]], "#f6f1e2", 2.6);
    // chips and glowing cracks
    f.flat(c, [[-38, -30], [-30, -37.6], [-31, -29]], "#2f3c52"); f.flat(c, [[44, 22], [38, 28], [36, 21]], "#4d6379");
    f.line(c, [[-34, 0], [-28, 8], [-31, 14], [-24, 21]], hot, 2.6); f.line(c, [[31, -42], [28, -35], [32, -31]], hot, 2.6);
    if (o.crack) { const l = [[-6, -43], [-2, -31], [-10, -22], [0, -12], [-7, 2], [4, 14], [-2, 30], [4, 46 + j]].slice(0, 2 + Math.round(6 * o.crack)); f.line(c, l, INK, 5.4); f.line(c, l, o.cold ? "#3a2a36" : "#ffb347", 1.8); }
  };
}
