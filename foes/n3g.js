/* ============================================================
   Kanji Duel — two scholars of the moonlit grove (N3): Hakutaku, the beast that knows every monster, and Fukuro, the owl sage
   Some poses carry extra numbers of their own.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on the ground
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const oval = (f, c, x, y, rx, ry, col, ink) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2); if (ink) f.shape(c, null, col, ink); else f.flat(c, null, col); };
/* limb with a shadow colour of its own */
const tube = (f, c, a, b, w0, w1, col, dark, bulge = 1.1, ink = 4) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.62), ink);
  });
};
const spiral = (f, c, x, y, rad, a, col, w, turns = 1.35) => {
  if (f.mode !== "ink") return;
  c.beginPath(); for (let i = 0; i <= 13; i++) { const u = i / 13, q = a + u * turns * Math.PI * 2, k = rad * (1 - u * 0.86); if (i) c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); else c.moveTo(x + Math.cos(q) * k, y + Math.sin(q) * k); }
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
};

/* ===== Hakutaku: nine eyes, and it has read everything ===== */
const MANE = "#2fa9d2", MANE2 = "#1b769f", FOAM = "#c4f3ff", RED = "#d8433a", PAPER = "#fff3d2";
/* a lock of the mane along +x that rolls itself up at the end */
const lock = (f, c, x, y, a, L, w, way = 1, col = MANE) => f.at(c, x, y, a, () => {
  c.scale(1, way);
  f.shape(c, [[-5, -w * 0.6], [L * 0.32, -w * 1.5, L * 0.72, -w * 1.12], [L * 1.14, -w * 0.9, L * 1.1, w * 0.1], [L * 1.04, w * 0.95, L * 0.74, w * 0.8], [L * 0.6, w * 0.74, L * 0.5, w * 0.36], [L * 0.24, w * 0.5, -5, w * 0.9]], col, 3.4);
  spiral(f, c, L * 0.78, -w * 0.14, w * 0.66, 2.6, FOAM, 2.1);
  f.line(c, [[1, -w * 0.3], [L * 0.2, -w * 0.85, L * 0.46, -w * 0.88]], FOAM, 1.8);
});
/* one of the nine; o = how far it is open */
const eye = (f, c, x, y, a, k, o, glad) => {
  if (f.mode !== "ink") return;
  f.at(c, x, y, a, () => {
    c.scale(k, k);
    if (o < 0.14) {
      const d = glad ? -7 : 6; f.line(c, [[-10, 0], [0, d, 10, 0]], INK, 3.4);
      if (!glad) for (const q of [-5, 0, 5]) f.line(c, [[q, 3], [q * 1.4, 7]], INK, 1.9);
      return;
    }
    const h = 8.6 * o, rim = [[-13, 0.6], [0, -h * 2, 13, 0.6], [0, h * 2, -13, 0.6]];
    f.flat(c, rim, INK);
    c.save(); f.path(c, [[-9.6, 0.4], [0, -h * 2 + 4.6, 9.6, 0.4], [0, h * 2 - 4, -9.6, 0.4]]); c.clip();
    f.flat(c, [[-12, -14], [12, -14], [12, 14], [-12, 14]], "#fffdf4"); oval(f, c, 2, 0, 5.6, 5.6, "#ffb92e"); oval(f, c, 2.6, 0, 2.5, 3.6, INK); oval(f, c, 0.4, -2.2, 1.4, 1.4, "#fff");
    c.restore();
  });
};
/* paper along a curve, written full from end to end, with the roll at its tip */
const scroll = (f, c, p0, p1, p2, p3, w, roll, n = 18) => {
  const M = [], L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, q = 1 - t; M.push([0, 1].map((k) => q * q * q * p0[k] + 3 * q * q * t * p1[k] + 3 * q * t * t * p2[k] + t * t * t * p3[k])); }
  M.forEach((m, i) => { const a = M[Math.max(0, i - 1)], b = M[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * w, y = (b[0] - a[0]) / d * w; L.push([m[0] + x, m[1] + y]); R.push([m[0] - x, m[1] - y]); });
  f.shape(c, [...L, ...R.slice().reverse()], PAPER, 3.8);
  f.flat(c, [...L, ...L.map((p, i) => between(p, R[i], 0.24)).reverse()], "#dcc79c");
  for (let i = 1; i < n; i++) { const a = between(L[i], R[i], 0.34 + (i % 3) * 0.05), b = between(L[i], R[i], 0.86 - (i % 2) * 0.14), z = between(M[i], M[i + 1], 0.5); f.line(c, [a, b], INK, i % 3 ? 2 : 3); if (i % 2) f.line(c, [between(a, b, 0.5), z], INK, 2); }
  const a = Math.atan2(M[n][1] - M[n - 1][1], M[n][0] - M[n - 1][0]);
  f.at(c, p3[0], p3[1], a, () => {
    f.shape(c, [[-4, -w - 7], [4, -w - 7], [4, w + 7], [-4, w + 7]], "#e8b340", 3.2);
    f.shape(c, [[-roll, -w - 1], [roll, -w - 1], [roll, w + 1], [-roll, w + 1]], f.cel(-roll, 0, roll, 0, PAPER, "#d3b67e", 0.55), 3.6);
  });
};
defineFoe({
  id: "hakutaku", level: "n3", temper: "steady", name: "白沢", sub: "HAKUTAKU · THE ALL-KNOWING", call: "IT", size: 1.1,
  intro: "It once dictated the names of all 11,520 kinds of monster to an emperor. You are not on the list yet. It has a brush ready and nine eyes on you.",
  colors: { foe: "#43c6e8", deep: "#155a78", glow: "#e6fbff", slab: "#1b5673", under: "#0d1a2c", name: "#fff3d6" },
  palette: { robe: "#fff9ec", trim: "#e8b340", skin: "#f4cfae", helm: "#2fa9d2", crest: "#ffb92e", cloth: "#d8433a" },
  crest: [
    { fill: "#2fa9d2", stroke: "#140d1c", "stroke-width": "3", d: "M50-6Q24-10 18 10-2 6 0 26-14 36-2 48-10 64 8 68 10 84 28 80L50 96 72 80Q90 84 92 68 110 64 102 48 114 36 100 26 102 6 82 10 76-10 50-6Z" },
    { fill: "none", stroke: "#c4f3ff", "stroke-width": "3.4", "stroke-linecap": "round", d: "M8 34Q0 30 4 24 12 20 14 28M10 60Q0 60 4 52M92 34Q100 30 96 24 88 20 86 28M90 60Q100 60 96 52" },
    { fill: "#efdcae", stroke: "#140d1c", "stroke-width": "3", d: "M34 6Q10 4 12-20 20-8 42-6ZM66 6Q90 4 88-20 80-8 58-6Z" },
    { fill: "#fff9ec", stroke: "#140d1c", "stroke-width": "3", d: "M24 30Q8 20-6 30 4 46 24 42ZM76 30Q92 20 106 30 96 46 76 42Z" },
    { fill: "#f4cfae", stroke: "#140d1c", "stroke-width": "3", d: "M50-4Q80-2 80 28 82 50 68 64L50 74 32 64Q18 50 20 28 20-2 50-4Z" },
    { fill: "#140d1c", d: "M50 0Q62 11 50 23 38 11 50 0ZM25 35Q35 27 46 37 35 47 25 35ZM75 35Q65 27 54 37 65 47 75 35Z" },
    { fill: "#ffb92e", d: "M50 5A6.5 6.5 0 1 0 50 18 6.5 6.5 0 1 0 50 5ZM29 36H43Q36 44 29 36ZM71 36H57Q64 44 71 36Z" },
    { fill: "#e4f7fb", stroke: "#140d1c", "stroke-width": "2.4", d: "M46 30Q34 16 20 26 14 34 16 46 24 34 44 35ZM54 30Q66 16 80 26 86 34 84 46 76 34 56 35Z" },
    { fill: "#e4f7fb", stroke: "#140d1c", "stroke-width": "2.8", d: "M50 56Q34 50 28 66 24 76 26 84 34 74 40 72 40 90 52 104 60 90 60 72 66 74 74 84 76 76 72 66 66 50 50 56Z" },
    { fill: "#e09a80", stroke: "#140d1c", "stroke-width": "2.4", d: "M46 38Q40 50 42 55 50 62 58 55 60 50 54 38Z" },
  ],
  // k = head seen from the shoulder; sc = how far the scroll has run out; op = how wide the eyes are
  build: { leg: [34, 28], arm: [31, 30], spine: 62, neck: 20, chains: [], gap: 146, size: 1, hop: 16, drop: [52, -8, 0] },
  poses: {
    idle:   more(pose(-54, -73, 1.5, 0.03, 30, 0, 0, 6, 0, -72, 0, -46, 0), { kx: 38, ky: -36, sc: 0, op: 0.6 }),
    coil:   more(pose(-62, -60, 1.06, 0.3, 14, 0, 0, 30, -34, -80, 0, -54, 0), { kx: 34, ky: -34, sc: 0, op: 1.1 }),
    dash:   more(pose(-40, -80, 1.62, 0.8, 74, -26, 0, 58, -40, -98, -18, -84, -8), { kx: 46, ky: -8, sc: 0.4, op: 1.1 }),
    strike: more(pose(-30, -73, 1.7, 0.86, 64, 0, 0, 42, 0, -82, 0, -58, 0), { kx: 44, ky: -8, sc: 1, op: 1.15 }),
    follow: more(pose(-28, -71, 1.74, 0.98, 64, 0, 0, 42, 0, -82, 0, -58, 0), { kx: 44, ky: -2, sc: 1, op: 1.1 }),
    hit:    more(pose(-62, -68, 1.3, -0.4, 30, 0, 0, 10, -12, -76, 0, -50, 0), { kx: 26, ky: -42, sc: 0, op: 0 }),
    win:    more(pose(-46, -36, 0.7, -0.1, 34, 0, 0, 14, 0, -30, 0, -12, 0), { kx: 30, ky: -36, sc: 0, op: 0 }),
    fall:   more(pose(-120, -33, 1.6, -1.12, -2, -12, 0, -16, -10, -52, -10, -36, -12), { kx: 52, ky: -2, sc: 0, op: 0 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, lost = this.state === "defeat", lie = lying(r), white = P.robe, dim = "#b9cfe2", far = "#cbd8e8", farDim = "#8ea9c6", atk = this.state === "attack", t = this.t, z = wave(this, 2.2);
    const sc = clamp(num(r.sc, 0), 0, 1), op = lost && t > 0.05 ? 0 : clamp(num(r.op, 0.6), 0, 1.2), kx = num(r.kx, 38), ky = num(r.ky, -36), glad = this.state === "win";
    // the nine blink one after another; the last three are on the side nobody sees
    const beat = calm() ? 99 : (this.clock * 2.4) % 14, open = (i, o) => (this.state === "idle" && Math.abs(beat - i - 0.5) < 0.42 ? 0 : o);
    c.save(); c.rotate(-r.tilt); if (lost) c.translate(0, -r.lift);
    const hoof = (p, a, near) => this.at(c, p[0], p[1], a, () => {
      const col = near ? "#3f6488" : "#2f4b6b", dk = near ? "#28435f" : "#1f334c";
      this.shape(c, [[1, -12], [-11, -11], [-14, 0], [3, 0]], dk, 3.4); this.shape(c, [[-3, -12], [-2, 0], [15, 0], [13, -8, 7, -12]], this.cel(0, -12, 0, 0, col, dk, 0.6), 3.4);
      this.shape(c, [[-12, -9], [-13, -18, -2, -19], [10, -19, 11, -10], [6, -7], [2, -11], [-3, -6], [-7, -10]], near ? MANE : MANE2, 3);
    });
    const ankle = (p, root, lean, len) => {
      const air = clamp(-p[1] / 26, 0, 1) * (1 - lie), d = Math.hypot(root[0] - p[0], root[1] - p[1]) || 1, x = lerp(lean, (root[0] - p[0]) / d, air), y = lerp(lerp(-1, -0.1, lie), (root[1] - p[1]) / d, air), n = Math.hypot(x, y) || 1;
      return { j: [p[0] + x / n * len, p[1] + y / n * len], a: Math.max(air, lie) * (Math.atan2(-y, -x) - Math.PI * 0.5) };
    };
    const hind = (root, x, y, near) => {
      const p = [x, y], an = ankle(p, root, lerp(-0.34, -1, lie), 27), kn = joint(root[0], root[1], an.j[0], an.j[1], B.leg[0], B.leg[1], -1); kn[1] = Math.min(kn[1], -13);
      const col = near ? white : far, dk = near ? dim : farDim;
      tube(this, c, an.j, between(an.j, p, 0.62), 8.6, 7.6, col, dk); hoof(p, an.a, near);
      tube(this, c, kn, an.j, 14, 8.6, col, dk, 1.05); tube(this, c, root, kn, near ? 23 : 21, 14, col, dk, 1.12);
      this.flat(c, [between(root, kn, 0.7), [kn[0] + 7, kn[1] + 3], between(kn, an.j, 0.4), [kn[0] - 6, kn[1] - 3]], col);
    };
    const front = (root, x, y, near) => {
      const p = [x, y], an = ankle(p, root, lerp(-0.04, -1, lie), 17), d = Math.hypot(an.j[0] - root[0], an.j[1] - root[1]), k = Math.min(1, (B.arm[0] + B.arm[1] - 0.5) / d), h = between(root, an.j, k), q = [p[0] + h[0] - an.j[0], p[1] + h[1] - an.j[1]], kn = joint(root[0], root[1], h[0], h[1], B.arm[0], B.arm[1], -1), m = between(between(root, h, 0.52), kn, 0.45); m[1] = Math.min(m[1], -12);
      const col = near ? white : far, dk = near ? dim : farDim;
      hoof(q, an.a, near); tube(this, c, m, h, 11.4, 9, col, dk, 1.02); tube(this, c, root, m, near ? 21 : 18, 12, col, dk, 1.08);
      this.flat(c, [between(root, m, 0.6), [m[0] + 7, m[1]], between(m, h, 0.5), [m[0] - 6, m[1]]], col);
    };
    // ox tail with a tuft of curls
    const tr = spine(-10, -20), sw = z * 4, te = lie > 0.02 ? [lerp(tr[0] - 26, tr[0] - 34, lie), lerp(tr[1] + 24, -12, lie)] : [tr[0] - 26 - (atk ? 12 : 0) + sw, Math.min(tr[1] + 24 - (atk ? 30 : 0), -44)];
    this.shape(c, [[tr[0] + 4, tr[1] - 7], [tr[0] - 24, tr[1] - 22, te[0] - 4, te[1]], [te[0] + 5, te[1] + 1], [tr[0] - 16, tr[1] - 8, tr[0] + 2, tr[1] + 8]], far, 3.8);
    { const a = lerp(atk ? 2.3 : glad ? 2.7 : 1.7, 3, lie) + z * 0.05; for (const [d, L, w, s, col] of [[0.6, 24, 7, -1, MANE2], [-0.62, 23, 7, 1, MANE2], [0.02, 33, 8.4, 1, MANE]]) lock(this, c, te[0], te[1], a + d * (1 - lie * 0.5), L, w, s, col); }
    hind(spine(2, 10), r.ox, r.oy, false); front(spine(-8, 66), r.wx, r.wy, false);
    // the body: +x runs along the back towards the head, +y is the belly
    const flat = r.torso - Math.PI / 2, on = (x, y) => [r.hx + Math.cos(flat) * x - Math.sin(flat) * y, r.hy + Math.sin(flat) * x + Math.cos(flat) * y], back = on(12, -40);
    this.at(c, r.hx, r.hy, flat, () => {
      this.shape(c, [[-24, 16], [-34, -6, -24, -24], [-8, -36, 18, -31], [34, -30, 48, -42], [72, -46, 86, -22], [94, 4, 78, 24], [58, 36, 30, 30], [8, 27, -4, 27], [-16, 28, -24, 16]], this.cel(0, -40, 0, 34, white, dim, 0.62), 4.4);
      for (const [x, y] of [[-10, -27], [2, -29], [40, 27], [24, 25]]) this.line(c, [[x, y], [x + 4, y + 5, x + 10, y + 4]], "#8ea9c6", 2);
    });
    // the scroll rides on its back until it is needed
    if (this.holds()) this.at(c, back[0], back[1], flat, () => {
      this.shape(c, [[-26, -3.4], [28, -3.4], [28, 3.4], [-26, 3.4]], P.trim, 3);
      this.shape(c, [[-20, -9], [22, -9], [22, 9], [-20, 9]], this.cel(0, -9, 0, 9, PAPER, "#d3b67e", 0.55), 3.6);
      this.shape(c, [[-9, -10], [-3, -10], [-3, 10], [-9, 10]], RED, 2.6); this.shape(c, [[6, -10], [12, -10], [12, 10], [6, 10]], RED, 2.6);
    });
    if (lost) front(on(66 - lie * 8, 14 - lie * 12), r.fx, r.fy, true);      // lying, the hind leg comes to rest on top
    hind(on(-1, 2 - lie * 2), r.bx, r.by, true);
    // three eyes on this flank
    [[-7, -13, 0.2], [20, -17, -0.05], [15, 8, 0.1]].forEach(([x, y, a], i) => { const p = on(x, y); eye(this, c, p[0], p[1], flat + a, 0.98, open(i + 3, op * 1.25), glad); });
    if (!lost) front(on(66, 14), r.fx, r.fy, true);
    // neck and mane
    const sh = spine(0, 62), hd = [sh[0] + kx, Math.min(sh[1] + ky + z * 0.8, lost ? -30 * lie : 0)], swept = atk ? clamp(Math.min(t / 0.12, (0.8 - t) / 0.2), 0, 1) * 0.5 : 0, w0 = on(56, -36);
    const nk = between(w0, hd, 0.4); tube(this, c, on(68, -8), between(on(68, -8), hd, 0.8), 28, 22, MANE2, MANE2, 1);
    const curls = (list) => { for (const [e, dx, dy, a, L, w, s, col] of list) { const p = between(on(62, -20), hd, e); lock(this, c, p[0] + dx, Math.min(p[1] + dy, lost ? -26 * lie : 0), (a < 3 ? lerp(a, 3 + a * 0.1, lie) : a) + (a > 1.8 ? swept * 0.5 : -swept * -0.6) + wave(this, 2.4, a * 3 + e) * 0.04, L, w, s, col); } };
    curls([[0.0, -8, -14, 3.5, 34, 10, 1, MANE2], [0.35, -10, -16, 3.7, 36, 10.5, 1, MANE2], [0.75, -8, -18, 4.0, 38, 10.5, 1, MANE2], [0.1, 12, 18, 1.9, 34, 10.5, -1, MANE2], [0.45, 14, 18, 1.6, 34, 10, -1, MANE2]]);
    curls([[1.0, -8, -14, 4.25, 36, 10.5, 1, MANE], [0.7, -12, -4, 3.7, 40, 11, 1, MANE], [0.35, -10, 0, 3.35, 40, 11, 1, MANE], [0.15, -2, 8, 2.75, 36, 10.5, 1, MANE], [0.4, 0, 14, 2.25, 36, 10.5, -1, MANE], [0.7, 0, 16, 1.85, 36, 10.5, -1, MANE]]);
    if (sc > 0.02) {                                                   // out it goes, over its own head
      // it runs along one arc from its back to the samurai's helmet: only the first part of the curve is drawn
      const p0 = [back[0] + 10, back[1] - 4], p1 = [p0[0] + 4, p0[1] - 78], p3 = [136, -112], p2 = [90, -190], a = between(p0, p1, sc), m = between(p1, p2, sc), b = between(a, m, sc), e = between(m, between(p2, p3, sc), sc);
      scroll(this, c, p0, a, b, between(b, e, sc), 12, lerp(10, 6, sc), Math.max(3, Math.round(18 * sc)));
    }
    this.at(c, hd[0], hd[1], r.head, () => {
      c.scale(1.16, 1.16);
      const shut = lost || this.state === "hit";
      // far ear, horns
      this.shape(c, [[22, -12], [34, -20, 43, -11], [37, 0, 23, -2]], far, 3.4); this.flat(c, [[26, -9], [34, -14, 39, -10], [34, -4, 26, -5]], "#e79c94");
      const horn = (pts, rings) => { this.shape(c, pts, this.cel(-30, 0, 40, 0, "#fbeec6", "#cfae74", 0.66), 3.6); for (const q of rings) this.line(c, q, "#8d6a3c", 2); };
      horn([[13, -24], [26, -27, 29, -36], [31, -46, 25, -56], [41, -48, 40, -34], [38, -20, 24, -15]], [[[27, -30], [33, -26]], [[31, -38], [37, -36]]]);
      horn([[-1, -24], [-15, -28, -19, -38], [-21, -49, -14, -60], [-32, -52, -31, -36], [-30, -20, -14, -14]], [[[-15, -30], [-22, -25]], [[-20, -40], [-28, -37]]]);
      // the brush behind its ear
      this.at(c, -20, -13, lerp(-2.72, -1.7, lie), () => {
        this.shape(c, [[-16, -2.6], [24, -2.6], [24, 2.6], [-16, 2.6]], RED, 3); this.shape(c, [[23, -3.6], [28, -3.6], [28, 3.6], [23, 3.6]], P.trim, 2.6);
        this.shape(c, [[28, -4], [36, -6.4, 45, 0], [36, 6.4, 28, 4]], "#fffaf0", 3); this.flat(c, [[35, -4.4], [40, -3.6, 45, 0], [40, 3.6, 35, 4.4], [38, 0, 35, -4.4]], INK);
      });
      // goat beard, then the face over its root
      const b = z * 2 - swept * 10;
      this.shape(c, [[-9, 14], [-10, 34, -1 + b * 0.4, 44], [6 + b, 52, 3 + b, 64], [17 + b, 58, 17 + b * 0.5, 44], [24, 32, 22, 14]], this.cel(-8, 0, 22, 0, "#9fd6ea", "#eefbff", 0.36), 3.6);
      this.line(c, [[1, 26], [2, 38, 8 + b * 0.6, 48]], "#5fb0cf", 2); this.line(c, [[11, 26], [14, 38, 11 + b * 0.8, 52]], "#5fb0cf", 2);
      this.shape(c, [[-21, -8], [-23, -28, 3, -29], [28, -29, 27, -8], [30, 5, 22, 14], [16, 23, 7, 23], [-8, 23, -15, 13], [-24, 4, -21, -8]], this.cel(-20, 0, 27, 0, "#d79c86", P.skin, 0.24), 4);
      // near ear
      this.at(c, -20, -6, lie * 1.5 + (this.state === "idle" && wave(this, 0.9) > 0.9 ? wave(this, 20) * 0.14 : 0), () => { this.shape(c, [[3, -7], [-10, -16, -25, -5], [-18, 9, 3, 6]], this.cel(0, -12, 0, 8, white, dim, 0.6), 3.6); this.flat(c, [[-1, -3], [-10, -9, -19, -3], [-13, 4, -1, 2]], "#e79c94"); });
      // the third eye stands upright
      if (shut) this.line(c, [[7.5, -25], [4, -19, 7.5, -13]], INK, 3); else eye(this, c, 7.5, -19, Math.PI / 2, 0.62, open(0, Math.max(0.75, op)), false);
      for (const [x, k, i] of [[-5, 1, 1], [19.5, 0.8, 2]]) {
        if (shut) { if (this.state === "hit" || t < 0.5) { const s = i === 1 ? 1 : -1; this.line(c, [[x - 6 * s * k, -9], [x + 5 * s * k, -4], [x - 6 * s * k, 1]], INK, 3.2); } else this.line(c, [[x - 8 * k, -4], [x, 2, x + 8 * k, -4]], INK, 3.2); continue; }
        eye(this, c, x, -4, 0, 0.8 * k, glad ? 0 : open(i, Math.max(op, 0.8)), glad);
        if (this.state === "idle" && open(i, 1)) { this.flat(c, [[x - 11 * k, -4.4], [x - 8 * k, -14, x, -13], [x + 8 * k, -14, x + 11 * k, -4.4]], "#e3ac92"); this.line(c, [[x - 10 * k, -4.4], [x + 10 * k, -4.4]], INK, 3); }      // it is bored
        this.line(c, [[x - 7 * k, 3.4], [x, 6.6, x + 6 * k, 3.6]], "#b06f60", 1.8);
      }
      // brows that have grown for four thousand years
      const lift = atk ? 2 : 0;
      this.shape(c, [[3, -9 + lift], [-3, -18 - lift, -14, -14 - lift], [-27, -9, -25, 9], [-19, -2, -11, -7 - lift], [-4, -9 - lift, 3, -5 + lift]], "#eefbff", 2.8);
      this.shape(c, [[12.6, -9 + lift], [17, -17 - lift, 25, -13 - lift], [34, -8, 32, 7], [28, -2, 24, -7 - lift], [18, -9 - lift, 12.6, -5 + lift]], "#d3ecf4", 2.8);
      // nose, moustache, mouth
      const gape = this.state === "hit" ? 5 : atk && swept > 0.2 ? 4 : 0;
      if (gape) this.shape(c, [[4, 13], [10, 10, 16, 13], [16, 17 + gape, 10, 18 + gape], [4, 17 + gape, 4, 13]], "#7a1626", 2.6); else this.line(c, glad ? [[3, 15], [11, 21, 18, 14]] : [[4, 17.6], [10, 15.6, 16, 18]], INK, 2.6);
      this.shape(c, [[9, 9], [-1, 6, -10, 14], [-17, 20, -15, 33], [-9, 22, 0, 18], [6, 16, 9, 12]], "#eefbff", 2.8); this.shape(c, [[12, 9], [20, 6, 26, 14], [31, 20, 28, 30], [24, 21, 18, 17], [14, 15, 12, 12]], "#d3ecf4", 2.8);
      this.shape(c, [[7.4, -6], [4, 2, 3, 6], [4, 11, 11, 10.6], [18, 11, 18, 6], [16, 1, 13, -6]], "#eab195", 0.1); this.line(c, [[7.4, -6], [4, 2, 3, 6], [4, 11, 11, 10.6], [18, 11, 18, 6], [17, 2, 14.6, -2]], INK, 2.8); this.line(c, [[7, 7.4], [9, 6, 10, 8]], INK, 1.8); this.line(c, [[13, 8], [14.4, 6, 16, 7.4]], INK, 1.8);
    });
    // a slap of ink where scroll and horns land
    if (atk && t > 0.2 && t < 0.42 && this.mode === "ink" && !calm()) {
      const e = (t - 0.2) / 0.22; c.globalAlpha = this.alpha * clamp((1 - e) * 2, 0, 1);
      for (let i = 0; i < 8; i++) { const a = -2.2 + i * 0.6, d = 16 + e * 40 + (i * 7) % 11; this.at(c, 142 + Math.cos(a) * d, -104 + Math.sin(a) * d, a, () => { this.flat(c, [[-4, 0], [6, -5 * (1 - e), 14, 0], [6, 5 * (1 - e), -4, 0]], i % 2 ? INK : "#43c6e8"); }); }
      c.globalAlpha = this.alpha;
    }
    c.restore();
  },
  // unrolled for good: it lies there and can be read by anybody
  weapon(c, x, y, a) { this.at(c, x, y, a, () => scroll(this, c, [-44, 0], [-16, -5], [14, 6], [44, 0], 8, 6)); },
});

/* ===== Fukuro: the owl who reads by moonlight ===== */
const AMBER = "#ffb52e", BARK = "#8a5a36", BARK2 = "#5a3724", SILVER = "#ddd6cf", SILVER2 = "#a49a9c", CAPE = "#4b6595", CAPE2 = "#2f4169";
/* a soft, round feather with bars across */
const quill = (f, c, x, y, a, L, w, col, bar, bars = 3, ink = 3.2) => f.at(c, x, y, a, () => {
  f.shape(c, [[0, -w * 0.5], [L * 0.5, -w * 1.15, L * 0.86, -w * 0.8], [L * 1.06, -w * 0.3, L, w * 0.35], [L * 0.86, w * 1.05, L * 0.5, w], [L * 0.2, w * 0.9, 0, w * 0.5]], col, ink);
  for (let i = 0; i < bars; i++) { const q = L * (0.88 - i * 0.2), h = i ? 0.74 : 0.6; f.line(c, [[q - 3, -w * h], [q + 2, 0, q - 3, w * h]], bar, Math.min(5, L * 0.07)); }
});
/* wing from shoulder to wrist; feathers turn from a0 at the wrist to a1 at the shoulder. s = 1 on the front side, -1 behind */
const owlWing = (f, c, sh, wr, a0, a1, L, s, C, op) => {
  const dx = wr[0] - sh[0], dy = wr[1] - sh[1], d = Math.hypot(dx, dy) || 1, el = [sh[0] + dx * 0.5 + dy / d * 9 * s, sh[1] + dy * 0.5 - dx / d * 9 * s];
  const on = (m) => (m < 0.5 ? between(wr, el, m * 2) : between(el, sh, m * 2 - 1));
  const row = (n, len, short, w, col, bar, bars) => { for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), p = on(Math.pow(u, 1.25) * 0.95); quill(f, c, p[0], p[1], lerp(a0, a1, Math.pow(u, 0.8)), len * (1 - u * short) * (i ? 1 : 0.92), w, col[i % 2], bar, bars); } };
  const seen = op > 0.1 || s < 0; row(seen ? 7 : 4, L, 0.28, lerp(8, 12, op), C.long, C.bar, 3); if (f.mode === "ink" && seen) { row(op > 0.1 ? 6 : 4, L * 0.62, 0.25, lerp(8, 10.4, op), C.cover, C.bar, 1); row(4, L * 0.33, 0.2, 8.6, C.small, C.edge, 0); }
  f.limb(c, el, wr, 9, 7.6, C.small[0], 1.05); f.limb(c, sh, el, 11, 9.4, C.small[0], 1.05);
};
const NEAR = { long: ["#a87446", "#956339"], cover: ["#c79a66", "#b98a57"], small: ["#8a5a36", "#7b4e2e"], bar: "#54321f", edge: "#c79a66" };
const FAR = { long: ["#714628", "#634024"], cover: ["#86582f", "#7a4e2b"], small: ["#5a3724", "#523222"], bar: "#351e16", edge: "#86582f" };
/* loose feather */
const down = (f, c, x, y, a, k, i) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[-12, 0], [-3, -7, 9, -4], [16, 0, 9, 4], [-3, 7, -12, 0]], i % 3 ? "#b98a57" : SILVER, 3); f.line(c, [[-16, 0], [9, 0]], BARK2, 1.8); });
/* The head is worked out as a ball that turns: th = which way the beak looks, 0 = at us, + = at the opponent.
   So it can turn as far as an owl likes. look: "open", "shut", "cross", "glad" */
const owlHead = (f, c, th, look, askew) => {
  const R = 33, put = (a) => [Math.sin(a), Math.cos(a)], C = (x, y) => [x, y];
  const tuft = (s) => { const [q, k] = put(th + s * 0.8), x = q * 27, n = q * 17; f.shape(c, [[x - 10, -20], [x - 8 + n * 0.4, -38, x + n, -56], [x + 9 + n * 0.3, -40, x + 11, -21]], k > -0.2 ? "#6d432a" : BARK2, 3.8); if (k > 0) f.flat(c, [[x - 3, -24], [x - 2 + n * 0.5, -38, x + n * 0.9, -49], [x + 5 + n * 0.3, -38, x + 6, -25]], "#c79a66"); };
  tuft(th > 0 ? 1 : -1); if (Math.cos(th) < 0) tuft(th > 0 ? -1 : 1);
  f.shape(c, [[-38, 2], [-41, -26, -16, -31], [0, -35, 16, -31], [41, -26, 38, 2], [37, 27, 0, 29], [-37, 27, -38, 2]], f.cel(0, -32, 0, 28, "#a06c42", BARK2, 0.7), 4.2);
  // rows of small bars all the way round
  if (f.mode === "ink") for (let i = 0; i < 18; i++) { const [q, k] = put(th + i * 0.349), low = i % 2; if (k > 0.3 && (Math.cos(th) < 0.2 || Math.cos(i * 0.349) < 0.62 || low)) for (const y of low ? [-25, -9, 8] : [-17, 0, 17]) { const w = 5 * k, x = q * (y < -20 ? 26 : y < -10 ? 32 : 34); f.line(c, [[x - w, y - 2], [x, y + 3, x + w, y - 2]], "#4a2b1c", 2.6); } }
  if (Math.cos(th) >= 0) tuft(th > 0 ? -1 : 1);
  const eyes = [-1, 1].map((s) => ({ s, q: put(th + s * 0.52) })).filter((e) => e.q[1] > 0.1).sort((a, b) => a.q[1] - b.q[1]), [bq, bk] = put(th);
  // facial discs
  for (const { q } of eyes) { const x = q[0] * R; oval(f, c, x, 2, 20 * q[1], 22, "#4a2b1c", 3.4); oval(f, c, x, 2, 17.4 * q[1], 19.4, SILVER); }
  for (const { q } of eyes) { const x = q[0] * R; if (f.mode === "ink") for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2; f.line(c, [[x + Math.cos(a) * 13 * q[1], 2 + Math.sin(a) * 13.6], [x + Math.cos(a) * 16.4 * q[1], 2 + Math.sin(a) * 18]], SILVER2, 2); } }
  for (const { s, q } of eyes) {
    const x = q[0] * R, w = Math.pow(q[1], 0.75);
    if (look === "open") {
      oval(f, c, x, 0, 12.6 * w, 12.6, INK); oval(f, c, x, 0, 10 * w, 10, AMBER); oval(f, c, x, 3, 7.6 * w, 6, "#ffd873"); oval(f, c, x + bq * 2.6, 0, 5.4 * w, 5.6, INK); oval(f, c, x + bq * 2.6 - 2.6 * w, -3.4, 2.2 * w, 2.2, "#fff");
    } else if (look === "cross") { f.line(c, [[x - 7 * w, -7], [x + 7 * w, 7]], INK, 4.4); f.line(c, [[x - 7 * w, 7], [x + 7 * w, -7]], INK, 4.4); }
    else f.line(c, [[x - 10 * w, look === "glad" ? 3 : -1], [x, look === "glad" ? -8 : 8, x + 10 * w, look === "glad" ? 3 : -1]], INK, 4);
    // pale brow from beak to ear tuft
    if (look !== "cross" && bk > 0) { const x0 = bq * R, x1 = x + s * 13 * w; f.shape(c, [[x0, 2], [lerp(x0, x1, 0.4), -13, x1 + s * 5 * w, -21], [lerp(x0, x1, 0.6), -22, x0, -9]], "#fbf6ea", 2.6); }
  }
  if (bk > 0.12) {
    const x = bq * 36;
    f.shape(c, [[x - 6 * bk, 3], [x + bq * 7, -2, x + 6 * bk + bq * 3, 4], [x + 6 * bk + bq * 5, 13, x + bq * 4, 21], [x - 6 * bk, 13, x - 6 * bk, 3]], f.cel(0, 0, 0, 21, "#6b6470", "#37303f", 0.5), 3);
    // tiny spectacles, far down on the beak
    if (askew !== null) f.at(c, x, 9, askew, () => {
      const g = [-1, 1].map((s) => { const q = put(th + s * 0.34); return [(q[0] - bq) * 34, 7.4 * Math.max(0.35, q[1])]; });
      for (const [gx, w] of g) { if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.55; oval(f, c, gx, 0, w, 7.4, "#e9fbff"); c.globalAlpha = f.alpha; for (const [lw, col] of [[4.6, INK], [2.2, "#ffe08a"]]) { c.beginPath(); c.ellipse(gx, 0, w, 7.4, 0, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } f.line(c, [[gx - w * 0.4, 2], [gx + w * 0.2, -4]], "#fff", 1.8); } }
      f.line(c, [[g[0][0] + g[0][1], -1], [0, -5, g[1][0] - g[1][1], -1]], INK, 4.4); f.line(c, [[g[0][0] + g[0][1], -1], [0, -5, g[1][0] - g[1][1], -1]], "#ffe08a", 2);
    });
  }
};
/* the book: shut on its cord, or open */
const book = (f, c, open) => {
  if (open) {
    f.shape(c, [[-21, -11], [0, -7], [21, -11], [21, 12], [0, 15], [-21, 12]], "#a5333a", 3.6);
    f.shape(c, [[-18, -13], [-8, -16, 0, -10], [8, -16, 18, -13], [18, 9], [8, 6, 0, 11], [-8, 6, -18, 9]], "#fff6dc", 2.8); f.line(c, [[0, -10], [0, 11]], INK, 2.2);
    for (const x of [-14, -9.4, -4.8, 5, 9.6, 14]) f.line(c, [[x, -9], [x, 3]], "#6b5a52", 1.8);
  } else {
    f.shape(c, [[-9, -12], [9, -12], [9, 12], [-9, 12]], "#a5333a", 3.4); f.flat(c, [[6, -10.4], [9, -10.4], [9, 10.4], [6, 10.4]], "#fff6dc"); f.flat(c, [[-3, -8], [2, -8], [2, 3], [-3, 3]], "#fff6dc"); for (const y of [-8, -3, 3, 8]) f.line(c, [[-9, y], [-5.6, y]], "#ffe08a", 1.6);
  }
};
defineFoe({
  id: "fukuro", level: "n3", temper: "quick", name: "梟", sub: "FUKURŌ · THE OWL SAGE", call: "HIM", size: 1.1,
  intro: "The night school of the grove has one teacher and no surviving complaints. His kanji is a bird on a tree. You will hear nothing, then the bell.",
  colors: { foe: "#ffb52e", deep: "#7a4310", glow: "#fff0c4", slab: "#4b2f3c", under: "#190f18", name: "#ffe9b8" },
  palette: { robe: "#8a5a36", trim: "#ddd6cf", skin: "#d9a441", helm: "#4b6595", crest: "#ffb52e", cloth: "#4b6595" },
  crest: [
    { fill: "#6d432a", stroke: "#140d1c", "stroke-width": "3", d: "M12 14Q4-4 2-22 24-14 40 2ZM88 14Q96-4 98-22 76-14 60 2Z" },
    { fill: "#8a5a36", stroke: "#140d1c", "stroke-width": "3", d: "M50-6Q96-8 98 34 96 72 50 78 4 72 2 34 4-8 50-6Z" },
    { fill: "#4b6595", stroke: "#140d1c", "stroke-width": "3", d: "M12 66Q50 84 88 66L78 84 50 100 22 84Z" },
    { fill: "#ddd6cf", stroke: "#4a2b1c", "stroke-width": "4", d: "M28 12A22 25 0 1 0 28 62 22 25 0 1 0 28 12ZM72 12A22 25 0 1 0 72 62 22 25 0 1 0 72 12Z" },
    { fill: "#140d1c", d: "M28 20A15 15 0 1 0 28 50 15 15 0 1 0 28 20ZM72 20A15 15 0 1 0 72 50 15 15 0 1 0 72 20Z" },
    { fill: "#ffb52e", d: "M28 23A12 12 0 1 0 28 47 12 12 0 1 0 28 23ZM72 23A12 12 0 1 0 72 47 12 12 0 1 0 72 23Z" },
    { fill: "#140d1c", d: "M29 29A6 6 0 1 0 29 41 6 6 0 1 0 29 29ZM71 29A6 6 0 1 0 71 41 6 6 0 1 0 71 29Z" },
    { fill: "#fbf6ea", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 40Q42 22 10 8 34 4 50 22 66 4 90 8 58 22 50 40Z" },
    { fill: "#4a4350", stroke: "#140d1c", "stroke-width": "2.4", d: "M43 40Q50 34 57 40 58 54 50 66 42 54 43 40Z" },
    { fill: "#e9fbff", "fill-opacity": ".5", stroke: "#ffe08a", "stroke-width": "3.4", d: "M36 44A9 9 0 1 0 36 62 9 9 0 1 0 36 44ZM64 44A9 9 0 1 0 64 62 9 9 0 1 0 64 44ZM45 51Q50 46 55 51" },
  ],
  // w, wa, wi = far wing: wrist, angle of its outer and inner feathers; o, oa, oi = near wing; op = how far they are unfolded; g = talons spread; th = where the head looks
  build: { leg: [29, 30], arm: [30, 30], spine: 46, neck: 24, chains: [], gap: 92, size: 1, hop: 40, drop: [30, -14, 0.1] },
  poses: {
    idle:   more(pose(-4, -48, 0.14, 0, -34, -54, 2.3, 18, 0, -16, 0, -42, -58), { wi: 1.8, oa: 2.35, oi: 1.75, op: 0, g: 0, th: 0.5 }),
    coil:   more(pose(-14, -40, 0.34, 0.06, 26, -132, -0.75, 20, 0, -28, 0, -64, -128), { wi: 0.5, oa: 3.75, oi: 2.3, op: 0.85, g: 0, th: 0.5 }),
    dash:   more(pose(-4, -86, 0.1, 0.1, 30, -160, -0.9, 34, -58, 16, -44, -62, -158), { wi: 0.4, oa: 3.95, oi: 2.6, op: 1, g: 0.6, th: 0.6 }),
    strike: more(pose(10, -72, -0.46, 0.3, 40, -144, -0.5, 76, -92, 72, -50, -66, -136), { wi: 0.8, oa: 3.55, oi: 2.2, op: 1, g: 1, th: 0.7 }),
    follow: more(pose(10, -66, -0.36, 0.3, 42, -130, -0.1, 74, -84, 68, -42, -68, -132), { wi: 1.0, oa: 3.2, oi: 2.0, op: 1, g: 1, th: 0.7 }),
    hit:    more(pose(-12, -50, -0.3, -0.16, 32, -104, 0.2, 26, -12, -22, 0, -62, -100), { wi: 1.3, oa: 2.9, oi: 2.0, op: 0.5, g: 0.3, th: 0.3 }),
    win:    more(pose(-4, -48, 0.02, 0.2, 40, -78, 0.4, 16, 0, -18, 0, -42, -58), { wi: 1.5, oa: 2.35, oi: 1.75, op: 0, g: 0, th: 0.45 }),
    fall:   more(pose(-38, -24, -1.2, -1.1, -26, -12, 0.16, 14, -44, 2, -30, -96, -10), { wi: 0.3, oa: 3.05, oi: 2.7, op: 0.8, g: 0.4, th: 0.25 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, lost = this.state === "defeat", lie = lying(r), atk = this.state === "attack", idle = this.state === "idle", t = this.t, op = clamp(num(r.op, 0), 0, 1), g = clamp(num(r.g, 0), 0, 1), won = this.state === "win";
    c.save(); c.rotate(-r.tilt); if (lost) c.translate(0, -r.lift);
    const flap = wave(this, 2.2) * 0.04, L = lerp(44, 78, op);
    owlWing(this, c, spine(12, 40), [r.wx, r.wy], r.wa - flap, num(r.wi, 1.6), L * 0.86, 1, FAR, op);
    // tail
    const root = spine(-14, 0); for (const [a, l] of [[2.5, 34], [1.9, 34], [2.2, 38]]) quill(this, c, root[0], root[1], lerp(a + r.torso * 0.6, 0.2 + (a - 2.2) * 0.3, lie), l, 9, BARK, BARK2, 2);
    // feathered trousers, four toes, black claws
    const leg = (hx, fx, fy, near) => {
      const hip = spine(hx, 2), an = [fx - 4 * g, fy - 12 * (1 - g)], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], -0.8), k = between(kn, between(hip, an, 0.5), 0.45), dir = Math.atan2(an[1] - hip[1], an[0] - hip[0]);
      const toe = near ? P.skin : "#a87a30", col = near ? "#c79a66" : "#86582f", dk = near ? "#93663d" : "#5f3c22";
      this.at(c, an[0], an[1], g * dir, () => {
        for (const [a, b, l, s] of [[2.75, 2.3, 9, -1], [0.62, 0.95, 10, 1], [0.05, -0.85, 14, 1], [0.27, 0.05, 15, 1]]) this.at(c, 0, 0, lerp(a, b, g), () => {
          c.scale(1, s); this.shape(c, [[l - 3, -4.6], [l + 7, -6, l + 11, 3], [l + 11, 6], [l + 4, 2, l - 3, 4]], "#2a2430", 2.8); tube(this, c, [0, 0], [l, 0], 5.4, 4.6, toe, "#8f6420", 1.02, 3.4);
        });
      });
      tube(this, c, k, an, 12, 8, col, dk, 1.05); tube(this, c, hip, k, 16, 12.6, col, dk, 1.1);
      for (const m of [0.25, 0.6, 0.9]) { const p = between(k, an, m); this.at(c, p[0], p[1], dir, () => this.line(c, [[-2, -6], [3, 0, -2, 6]], BARK2, 2.4)); }
    };
    leg(-9, r.bx, r.by, false); leg(10, r.fx, r.fy, true);
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-24, 8], [-36, -16, -29, -42], [-18, -56, 4, -55], [28, -52, 32, -26], [33, 0, 18, 11], [-4, 18, -24, 8]], this.cel(-32, 0, 33, 0, BARK, "#e9d7b4", 0.42), 4.4);
      // neat rows of barred feathers down the front
      for (const [y, n, x0] of [[-28, 4, -4], [-18, 4, 0], [-8, 4, -5], [2, 3, 0]]) for (let i = 0; i < n; i++) { const x = x0 + i * 10; if (x < 29) { this.line(c, [[x - 5, y - 3], [x, y + 5, x + 5, y - 3]], BARK, 2.4); this.line(c, [[x, y - 5], [x, y - 1]], BARK2, 2.2); } }
      for (const [x, y] of [[-26, -22], [-24, -8], [-15, -15], [-15, 0]]) this.line(c, [[x - 5, y - 3], [x, y + 5, x + 5, y - 3]], BARK2, 2.6);
    });
    // the book on its cord
    if (this.holds() && !won) { const p = spine(17, 12); this.at(c, p[0], p[1], wave(this, 1.8) * 0.08 + r.torso * 0.4, () => { this.line(c, [[0, -14], [0, 2]], INK, 4.4); this.line(c, [[0, -14], [0, 2]], RED, 2.2); this.at(c, 0, 12, 0.08, () => { c.scale(0.86, 0.86); book(this, c, false); }); }); }
    owlWing(this, c, spine(-13, 40), [r.ox, r.oy], r.oa + flap, num(r.oi, 1.8), L, -1, NEAR, op);
    // short cape of a travelling scholar
    this.at(c, r.hx, r.hy, r.torso, () => {
      const s = wave(this, 2) * 1.5, b = op * 6 * (1 - lie) - lie * 11;
      this.shape(c, [[-20, -58], [-36 - b, -44, -40 - b, -22 + s], [-31 - b, -23, -28, -17 + s], [-18, -22, -13, -15 + s], [-2, -21, 4, -16], [12, -24, 14, -30], [20, -24, 25, -23], [33, -25, 36, -32], [34, -50, 20, -60]], this.cel(-36, 0, 36, 0, CAPE2, CAPE, 0.36), 4);
      this.line(c, [[-39 - b, -26 + s], [-30 - b, -27, -28, -21 + s], [-18, -26, -13, -19 + s], [-2, -25, 3, -20]], P.trim, 2.6); this.line(c, [[16, -33], [20, -28, 25, -27], [31, -28, 35, -34]], P.trim, 2.6);
      this.line(c, [[14, -30], [12, -42, 14, -54]], INK, 3);
      this.shape(c, [[13, -50], [4, -56, 3, -48], [4, -43, 13, -47], [21, -42, 23, -48], [22, -55, 13, -50]], RED, 2.8); this.line(c, [[12, -46], [9, -38]], RED, 2.8); this.line(c, [[14, -46], [18, -38]], RED, 2.8);
    });
    if (won) this.at(c, 52, -74, -0.12 + wave(this, 1.4) * 0.03, () => book(this, c, true));
    /* the head: every so often it goes round further than it should, then it tilts */
    const u = calm() || !idle ? 0 : (this.clock + 6) % 11, turn = u > 1 && u < 4 ? easeInOut(clamp(Math.min(u - 1, 4 - u) / 0.8, 0, 1)) : 0, tip = u > 5.4 && u < 8 ? easeInOut(clamp(Math.min(u - 5.4, 8 - u) / 0.4, 0, 1)) : 0;
    const hd = [S.head[0], Math.min(S.head[1], lost ? lerp(0, -33, lie) : 0)], blink = !calm() && idle && (this.clock * 0.42) % 1 > 0.95;
    this.at(c, hd[0], hd[1], r.torso * 0.3 + r.head + tip * 0.75, () => owlHead(this, c, num(r.th, 0.5) - turn * 3.5, lost && t > 0.05 ? "cross" : this.state === "hit" && t < 0.34 ? "shut" : won ? "glad" : blink ? "shut" : "open", lost ? lerp(0, 0.6, lie) : this.state === "hit" ? 0.3 : 0));
    // feathers fly
    if (this.mode === "ink" && !calm() && ((atk && t > 0.2 && t < 0.5) || (this.state === "hit" && t < 0.45))) {
      const e = atk ? (t - 0.2) / 0.3 : t / 0.45, o = atk ? [104, -82] : spine(6, 10); c.globalAlpha = this.alpha * clamp((1 - e) * 2, 0, 1);
      if (atk) for (const [y, a] of [[-98, -0.2], [-84, 0], [-70, 0.2]]) this.at(c, 92, y, a, () => this.flat(c, [[0, -2], [22, -6 * (1 - e), 40 + e * 20, 6], [20, 3, 0, 3]], "#fff0c4"));
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, d = 14 + e * 48; down(this, c, o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d + e * e * 20, a + e * 4, 0.75, i); }
      c.globalAlpha = this.alpha;
    }
    if (lost && t > 0.3) for (let i = 0; i < 6; i++) {                 // the last ones come down on top of the heap
      const e = clamp((t - 0.3 - i * 0.09) / 0.9, 0, 1), x = [-20, -70, -118, -46, 14, -92][i], y1 = [-5, -44, -5, -40, -4, -5][i]; if (e > 0) down(this, c, x + Math.sin(e * 7 + i) * 12 * (1 - e), lerp(-120 - i * 6, y1, e), (i * 1.3) % 0.7 + (1 - e) * 2, 0.85, i);
    }
    c.restore();
  },
  weapon(c, x, y, a) { this.at(c, x, y, a, () => book(this, c, true)); },
});
}
