/* ============================================================
   Kanji Duel — more N1 enemies: Susanoo, Nue
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   ============================================================ */
"use strict";

{
const lerp = (a, b, e) => a + (b - a) * e;
const mid = (a, b, e = 0.5) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const soft = (pts) => pts.slice(1).map((p, i) => (i === pts.length - 2 ? p : [...p, ...mid(p, pts[i + 2])]));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
/* 0 at rest, 1 in the middle of an attack */
const busy = (f, a = 0.07, b = 0.16) => (f.state === "attack" ? clamp(Math.min(f.t / a, (f.dur - f.t) / b), 0, 1) : 0);
/* the falling body is turned; this leads back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
/* the two sides of a tube along points, ws = half width at each; low = nothing sinks below this height */
const sides = (pts, ws, low = 1e9) => {
  const A = [], B = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * ws[j], y = (b[0] - a[0]) / d * ws[j];
    A.push([pts[j][0] + x, Math.min(low, pts[j][1] + y)]); B.push([pts[j][0] - x, Math.min(low, pts[j][1] - y)]);
  }
  return { A, B, across: (j, k) => mid(A[j], B[j], k) };
};
const tube = (P, Q) => { const q = Q.slice().reverse(); return [P[0], ...soft(P), q[0], ...soft(q)]; };

/* ===== Susanoo: storm god of the age before the samurai; seven-branched sword, a cloak that breaks like the sea ===== */
const SEA = "#1f6fd6", DEEP = "#123a86", PALE = "#7fd0ff", FOAM = "#f4fcff", BRONZE = "#d8943a";
/* the claws of a breaking wave: a scalloped, hooked rim along +x, leaning over its end */
const claws = (f, c, k) => {
  f.shape(c, [[-26, 20], [-20, 34, -8, 32], [-4, 46, 8, 40], [16, 48, 24, 36], [38, 38, 38, 24], [50, 18, 42, 8], [46, -2, 35, -6], [38, 2, 33, 7], [36, -2, 26, -4], [30, 4, 25, 10], [25, 3, 15, 4], [19, 9, 13, 15], [6, 12, -2, 18], [-12, 16, -26, 20]].map((p) => p.map((v) => v * k)), FOAM, 3.6);
  for (const l of [[[-12, 25], [2, 27, 10, 22]], [[8, 32], [22, 30, 25, 17]], [[30, 26], [37, 18, 33, 12]]]) f.line(c, l.map((p) => p.map((v) => v * k)), "#86bdf0", 2.6);
};
defineFoe({
  id: "susanoo", level: "n1", temper: "heavy", name: "須佐", sub: "SUSANOO · THE STORM BREAKER", call: "HIM", size: 1.18,
  intro: "Heaven threw him out for bad manners. He cut an eight-headed serpent to pieces and then wrote a poem about it. You are expected to know it by heart.",
  colors: { foe: "#2f8cff", deep: "#123f8c", glow: "#d5f0ff", slab: "#0f3470", under: "#081226", name: "#ffdf9a" },
  palette: { robe: "#2468cf", trim: "#d8943a", skin: "#d99868", helm: "#2a3a78", crest: "#f0b850", cloth: "#1f6fd6" },
  crest: [
    { fill: "#2a3a78", stroke: "#0d1230", "stroke-width": "2.5", d: "M50 14 38-16 30 2 12-14 14 10-8 0 4 22 20 34H80L96 22 108 0 86 10 88-14 70 2 62-16Z" },
    { fill: "#2a3a78", stroke: "#0d1230", "stroke-width": "3", d: "M12 18Q-6 18-4 34-2 44 8 45-4 50 0 64 8 78 20 68 26 56 18 46 26 40 24 28 20 18 12 18ZM88 18Q106 18 104 34 102 44 92 45 104 50 100 64 92 78 80 68 74 56 82 46 74 40 76 28 80 18 88 18Z" },
    { fill: "#8fbaff", d: "M4 26Q8 21 14 24 8 26 7 33ZM96 26Q92 21 86 24 92 26 93 33ZM9 52Q14 52 14 58 9 62 9 52ZM91 52Q86 52 86 58 91 62 91 52Z" },
    { fill: "#e8484a", d: "M2 42H20V48H4ZM98 42H80V48H96Z" },
    { fill: "#e6a878", d: "M20 32Q28 14 50 14 72 14 80 32L79 58Q70 78 50 80 30 78 21 58Z" },
    { fill: "#99543f", d: "M50 14Q72 14 80 32L79 58Q70 78 50 80Z", opacity: ".55" },
    { fill: "#2a3a78", d: "M18 52Q34 58 50 54 66 58 82 52L86 70 74 74 70 88 60 84 50 100 40 84 30 88 26 74 14 70Z" },
    { fill: "#8fbaff", d: "M28 64 32 74 27 69ZM72 64 68 74 73 69ZM40 82 44 88 47 82ZM60 82 56 88 53 82Z" },
    { fill: "#5b0f1c", d: "M33 61Q50 56 67 61L63 77Q50 82 37 77Z" },
    { fill: "#fffaf0", d: "M35 62Q50 57.5 65 62L64 67Q50 63 36 67Z" },
    { fill: "#0d1230", d: "M17 27 47 41 47 49 20 40ZM83 27 53 41 53 49 80 40Z" },
    { fill: "#d6f8ff", d: "M24 43 46 49 40 55 28 53ZM76 43 54 49 60 55 72 53Z" },
    { fill: "#1557c8", d: "M35 46 42 48 40 54 35 53ZM65 46 58 48 60 54 65 53Z" },
    { fill: "#f0b850", stroke: "#5a3210", "stroke-width": "2", d: "M16 20Q50 4 84 20V30Q50 14 16 30ZM50-18 61 3 55 16H45L39 3Z" },
    { fill: "#36c98c", stroke: "#0d4a38", "stroke-width": "2", d: "M50-4A5.5 5.5 0 1 0 50 7 5.5 5.5 0 1 0 50-4Z" },
  ],
  build: { leg: [32, 33], arm: [36, 36], spine: 57, neck: 14, chains: [[1, -13, 11, 11, 0.86], [0.5, -16, 8, 11, 0.5]], gap: 168, size: 1, hop: 30, drop: [34, -10, 0.02] },
  poses: {
    idle:   pose(-8, -58, 0.1, -0.02, 53, -96, -1.16, 34, 0, -40, 0, -50, -82),
    coil:   pose(-24, -48, -0.24, 0.12, -14, -160, -2.72, 30, 0, -50, 0, -10, -150),
    dash:   pose(10, -66, 0.22, -0.1, 26, -170, -2.3, 46, -26, -46, -20, 10, -160),
    strike: pose(15, -46, 0.54, -0.28, 82, -76, 0.3, 58, 0, -58, 0, 60, -80),
    follow: pose(16, -41, 0.66, -0.34, 78, -52, 0.4, 58, 0, -58, 0, 60, -56),
    hit:    pose(-18, -55, -0.4, -0.28, 28, -120, -1.95, 32, -7, -42, 0, -52, -112),
    win:    pose(-6, -62, -0.06, -0.14, 38, -148, -1.3, 30, 0, -36, 0, -48, -80),
    fall:   pose(12, -58, 0, -0.1, 28, -78, 0, 28, -4, 4, 0, 40, -116),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, skin = P.skin, dim = hexTint(skin, -0.38), bronze = P.trim, dull = hexTint(bronze, -0.42), blue = P.robe, dusk = hexTint(blue, -0.45), linen = "#f3f1ea", grey = "#a9b2cf", hair = P.helm;
    const held = this.holds(), two = busy(this), out = this.state === "defeat" && this.t > 0.4;
    // the cloak: cloth at his shoulders, sea at its end
    if (held && this.mode === "ink" && !calm()) for (let i = 0; i < 9; i++) { const u = (this.clock * 1.9 + i * 0.37) % 1, x = -84 + i * 22 - u * 26, y = -196 + ((i * 53) % 50) + u * 110; this.line(c, [[x, y], [x - 5, y + 17]], "#bfe6ff", 2.4); }      // rain that falls only on him
    const loose = this.cloth[1]; this.cloth[1] = loose.map((p) => (p.y > -14 ? { x: p.x, y: -14 + (p.y + 14) * 0.12 } : p));      // comes to rest on the ground
    this.ribbon(c, S, 1, 22, 40, DEEP, "#0b2458", true); this.cloth[1] = loose;
    world(this, c, S, () => {
      const pts = this.cloth[0].map((p) => [p.x, p.y]), n = pts.length, T = sides(pts, pts.map((_, j) => 11 + 19 * Math.sin(Math.min(1, j / (n - 3)) * 1.5)), 6);
      this.shape(c, tube(T.A, T.B), DEEP, 4.4);
      const strip = (a, b, col) => { const L = [], R = []; for (let j = 0; j < n; j++) { L.push(T.across(j, a)); R.push(T.across(j, b)); } this.flat(c, tube(L, R), col); };
      strip(0.02, 0.62, SEA); strip(0.2, 0.3, PALE); strip(0.42, 0.47, PALE); strip(0.72, 0.77, SEA);
      // foam on its back, growing towards the end
      for (let j = 4; j < n - 1; j++) { const p = T.across(j, -0.02), k = 3.4 + (j - 3) * 0.9 + (j % 2) * 1.2; this.ball(c, p[0], p[1], k, FOAM, 3.4); }
      for (let j = 4; j < n - 1; j++) { const p = T.across(j, -0.02), q = T.across(Math.min(n - 1, j + 1), 0.04), k = 3.2 + (j - 3) * 0.9 + (j % 2) * 1.2, m = mid(p, q); dot(this, c, m[0], m[1], k * 0.95, FOAM); dot(this, c, p[0], p[1], k, FOAM); }
      const e = pts[n - 1], q = pts[n - 3];
      const flow = Math.atan2(e[1] - q[1], e[0] - q[0]);
      this.at(c, e[0], Math.min(e[1], -8 - 34 * Math.max(0, Math.sin(flow))), flow, () => { c.translate(-6, -4); claws(this, c, 0.92 + wave(this, 3) * 0.04); });
      if (held) for (let i = 0; i < 4; i++) { const u = calm() ? 0.4 : (this.clock * 0.8 + i * 0.27) % 1, a = -1.2 + i * 0.9; this.ball(c, e[0] - 24 - u * (16 + i * 5), Math.min(-4, e[1] - 26 + a * 14 + u * u * 26), 3.4 * (1 - u * 0.6), FOAM, 2.6); }
    });
    // both hands take the sword as soon as he strikes
    const grip = [r.wx, r.wy], near0 = [r.wx - Math.cos(r.wa) * 17 * two, r.wy - Math.sin(r.wa) * 17 * two], to = mid([r.ox, r.oy], grip, two);
    const bracer = (arm, col, w) => { const p = mid(arm.h, arm.el, 0.26), q = mid(arm.h, arm.el, 0.66); this.limb(c, p, q, w, w + 1.8, col, 1); this.line(c, [mid(p, q, 0.2), mid(p, q, 0.8)], tint(bronze, 0.45), 2); };
    const far = this.arm(c, S, lerp(-16, -11, two), to, 14, 9.6, dim, dim, to[0] < 0 ? -1 : 1);
    bracer(far, dull, 10); this.ball(c, far.h[0], far.h[1], 8.8, dim);
    const cap = (arm, w, col, band) => {              // short linen sleeve, tied above the elbow
      const { sh, el } = arm, L = Math.hypot(el[0] - sh[0], el[1] - sh[1]) || 1;
      this.at(c, sh[0], sh[1], Math.atan2(el[1] - sh[1], el[0] - sh[0]), () => {
        this.shape(c, [[-9, -w * 0.8], [6, -w * 1.25, L * 0.62, -w * 0.98], [L * 0.7, 0, L * 0.62, w], [4, w * 1.3, -9, w * 0.8], [-14, 0, -9, -w * 0.8]], this.cel(0, -w, 0, w, col, tint(col, -0.34), 0.6));
        this.shape(c, [[L * 0.44, -w * 1.08], [L * 0.6, -w], [L * 0.68, 0, L * 0.6, w], [L * 0.44, w * 1.08], [L * 0.52, 0, L * 0.44, -w * 1.08]], band, 3);
      });
    };
    cap(far, 15, grey, dusk);
    // wide linen trousers, tied below the knee with a cord and bells
    const leg = (fx, fy, col, cord, shoe, side) => {
      const hip = [r.hx + side * 9, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1), s = mid(kn, [fx, fy - 8], 0.24), ink = tint(col, -0.5);
      this.shape(c, [[fx - 11, fy - 12], [fx - 12, fy], [fx + 17, fy], [fx + 24, fy - 4, fx + 21, fy - 12], [fx + 14, fy - 7, fx + 8, fy - 13]], shoe);
      this.line(c, [[fx - 11, fy - 3], [fx + 19, fy - 3]], tint(shoe, 0.35), 2);
      this.at(c, s[0], s[1], Math.atan2(fy - 8 - s[1], fx - s[0]) - Math.PI / 2, () => {      // flared lower leg
        const l = Math.hypot(fx - s[0], fy - 8 - s[1]);
        this.shape(c, [[-9, 0], [-13, l * 0.6, -13, l - 1], [0, l + 3, 13, l - 1], [13, l * 0.6, 9, 0]], this.cel(-14, 0, 15, 0, tint(col, -0.34), col, 0.42));
        this.line(c, [[-3, 5], [-5, l - 1]], ink, 1.8); this.line(c, [[4, 5], [6, l - 1]], ink, 1.8);
        this.line(c, [[-12, l - 5], [0, l - 1, 12, l - 5]], cord, 3);
      });
      this.limb(c, hip, s, 17, 14.5, col, 1.42);
      this.line(c, [[hip[0] + 5, hip[1] + 8], [kn[0] + 7, kn[1] - 3, s[0] + 5, s[1]]], ink, 2); this.line(c, [[hip[0] - 5, hip[1] + 9], [kn[0] - 4, kn[1], s[0] - 5, s[1]]], ink, 2);
      this.at(c, s[0], s[1], Math.atan2(fy - 8 - kn[1], fx - kn[0]) - Math.PI / 2, () => {
        this.shape(c, [[-13, -3], [13, -3], [12, 3.4], [-12, 3.4]], cord, 3.2);
        if (side > 0) { this.shape(c, [[7, 1], [2, 13], [7, 11], [9, 15], [12, 2]], cord, 2.8); this.ball(c, 9, 0, 4.4, P.crest, 2.8); dot(this, c, 9, 1, 1.4, INK); }
      });
    };
    leg(r.bx, r.by, grey, dusk, "#2a2036", -1); leg(r.fx, r.fy, linen, blue, "#4a3040", 1);
    // tunic below the armour
    this.at(c, r.hx, r.hy, r.torso * 0.6, () => {
      const w = wave(this, 2.6) * 1.5;
      this.shape(c, [[-24, -10], [-34 - w, 22], [-16, 27, -6, 21], [6, 30, 16, 23], [26, 27, 34 - w, 20], [25, -10]], this.cel(-30, 0, 32, 0, dusk, blue, 0.42));
      this.line(c, [[-32 - w, 17], [-16, 22, -6, 16], [6, 25, 16, 18], [25, 22, 32 - w, 15]], FOAM, 3);
      this.line(c, [[-12, 4], [-14, 14]], tint(blue, -0.55), 1.8); this.line(c, [[18, 3], [22, 13]], tint(blue, -0.55), 1.8);
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      // bronze plates laced in rows, flaring over the hips
      const metal = this.cel(-34, 0, 36, 0, dull, bronze, 0.42);
      this.shape(c, [[-22, -10], [-33, 10], [0, 18, 34, 9], [24, -10]], metal);
      for (const x of [-20, -9, 3, 14, 24]) this.line(c, [[x * 0.8, -6], [x * 1.12, 13 - Math.abs(x) * 0.1]], tint(bronze, -0.62), 1.8);
      this.line(c, [[-29, 5], [0, 13, 30, 4]], "#f7e3b0", 2.2);
      this.shape(c, [[-21, -4], [-38, -28, -33, -52], [-12, -67, 16, -61], [40, -52, 36, -27], [31, -10, 23, -4], [0, 2, -21, -4]], metal);
      this.flat(c, [[29, -54], [37, -42, 32, -22], [28, -8, 21, -5], [17, -5], [30, -28, 21, -59]], tint(bronze, 0.32));
      for (const y of [-18, -29, -40]) {
        this.line(c, [[-32, y], [4, y + 9, 35, y]], tint(bronze, -0.62), 2.2);
        if (this.mode === "ink") for (let i = 0; i < 6; i++) { const u = i / 5; dot(this, c, -25 + u * 54, y + 6 + Math.sin(u * Math.PI) * 4.4, 1.5, i < 3 ? "#5a3316" : "#7a4a1c"); }
      }
      this.shape(c, [[-25, -12], [26, -12], [27, -3], [-25, -3]], this.cel(-25, 0, 27, 0, dusk, "#e9edf6", 0.4), 3.4);
      this.shape(c, [[8, -8], [2, 14], [8, 12], [12, 19], [16, -7]], "#e9edf6", 3); this.ball(c, 11, -7, 5.4, blue, 3);
      // collar of the tunic, bare throat
      this.shape(c, [[-20, -60], [0, -69, 26, -62], [22, -48, 8, -44], [-10, -46, -20, -60]], this.cel(-18, 0, 24, 0, dusk, linen, 0.36), 3.4);
    });
    if (held) this.weapon(c, r.wx, r.wy, r.wa);
    if (two > 0.6) { this.ball(c, far.h[0], far.h[1], 8.8, dim); this.at(c, far.h[0], far.h[1], r.wa, () => { for (const x of [-4, 0.4, 4.6]) this.line(c, [[x, -6], [x + 0.6, 1]], tint(skin, -0.75), 1.8); }); }
    const near = this.arm(c, S, 17, near0, 15.5, 10.4, skin, skin);
    this.line(c, [mid(near.sh, near.el, 0.62), mid(near.sh, near.el, 0.9)], tint(skin, -0.45), 2);
    bracer(near, bronze, 11);
    this.ball(c, near.h[0], near.h[1], 9.6, skin);
    if (held) this.at(c, near.h[0], near.h[1], r.wa, () => { for (const x of [-4, 0.6, 5]) this.line(c, [[x, -6.6], [x + 0.6, 1]], tint(skin, -0.6), 1.8); });
    cap(near, 16.5, linen, blue);
    // string of comma beads
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.line(c, [[-24, -56], [4, -6, 29, -55]], "#5b1420", 3);
      for (let i = 0; i < 7; i++) {
        const u = (i + 0.5) / 7, v = 1 - u, x = v * v * -24 + 2 * u * v * 4 + u * u * 29, y = v * v * -56 + 2 * u * v * -6 + u * u * -55, k = i === 3 ? 1.6 : 1.15, col = i === 3 ? "#36c98c" : i % 2 ? "#f4fcff" : "#e8484a";
        this.at(c, x, y, (u - 0.5) * -1.2, () => { c.scale(k, k); this.shape(c, [[-3.6, 0], [-3.6, -4, 0.4, -4], [5, -3.6, 4.4, 2], [3.6, 8, -3, 9], [1, 5, -0.6, 3.6], [-3.6, 3, -3.6, 0]], col, 2.6 / k); dot(this, c, 0.4, -0.4, 1, INK); });
      }
    });
    this.at(c, S.head[0] + 12, S.head[1] - 2, r.torso * 0.3 + r.head, () => {
      const hi = "#7fb0ff", gust = wave(this, 5) * 1.6, roar = two > 0.3 || this.state === "win";
      c.scale(1.08, 1.08);
      // hair torn back by the gale
      this.shape(c, [[16, -12], [20, -24], [8, -25], [4, -37 + gust], [-6, -27], [-20, -41 + gust], [-20, -27], [-39, -34 - gust], [-31, -20], [-50, -18 + gust], [-33, -8], [-45, 2 - gust], [-26, 4], [-14, 12], [6, 0]], this.cel(-44, -4, 16, -20, "#121a44", hair, 0.4));
      for (const l of [[[-8, -17], [-14, -26, -19, -33]], [[-14, -13], [-26, -20, -34, -26]], [[-17, -7], [-30, -12, -42, -15]], [[4, -19], [4, -26, 4, -30]]]) this.line(c, l, hi, 2.2);
      const loop = (x, y, k, a) => this.at(c, x, y, a, () => {        // hair looped at the ear
        c.scale(k, k);
        c.beginPath(); c.ellipse(0, 17, 8, 11, 0, 0, Math.PI * 2); this.shape(c, null, this.cel(-8, 0, 8, 0, "#121a44", hair, 0.4), 3.6);
        if (this.mode === "ink") { c.beginPath(); c.ellipse(0, 18, 3, 5.6, 0, 0, Math.PI * 2); c.fillStyle = hi; c.fill(); c.beginPath(); c.ellipse(0.8, 18.6, 2.2, 4.6, 0, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); }
        c.beginPath(); c.ellipse(0, -3, 8.4, 9, 0, 0, Math.PI * 2); this.shape(c, null, this.cel(-8, 0, 8, 0, "#121a44", hair, 0.4), 3.6);
        this.line(c, [[-3, -8], [3, -7, 4, 0]], hi, 1.8);
        this.shape(c, [[-6.4, 4], [6.4, 4], [6.4, 9], [-6.4, 9]], "#e8484a", 2.8);
      });
      loop(23, -1, 0.82, -0.14);
      this.shape(c, [[-14, -10], [2, -21, 19, -11], [23, -4], [21, 9], [14, 19, 3, 18], [-12, 14, -14, -10]], this.cel(-14, 0, 23, -4, dim, skin, 0.36));
      // beard: it flies with the wind
      this.shape(c, [[-15, 1], [-9, 4, -7, 9], [6, 5, 17, 8], [20, 5, 22.6, 0], [25, 10], [20, 14], [22, 23], [15, 23], [12, 34 + gust], [6, 27], [-3, 40 - gust], [-5, 28], [-18, 36 + gust], [-13, 25], [-27, 25 - gust], [-15, 14]], this.cel(-30, 18, 26, 8, "#121a44", hair, 0.42), 3.8);
      for (const l of [[[-9, 15], [-15, 20, -20, 22]], [[-4, 20], [-8, 26, -13, 30]], [[3, 22], [2, 28, -1, 33]], [[10, 20], [11, 25, 11, 28]], [[16, 15], [18, 17, 19, 19]]]) this.line(c, l, hi, 2.2);
      // roaring mouth
      const m = roar ? 4 : 0;
      this.flat(c, [[-5, 9], [7, 5, 18, 8.6], [17, 17 + m, 7, 18 + m], [-4, 17 + m, -5, 9]], "#5b0f1c");
      this.flat(c, [[-3.4, 9.4], [7, 6.6, 16.6, 9], [16, 12], [7, 10, -2.8, 12.6]], "#fffaf0"); this.flat(c, [[1, 16.6 + m], [7, 12 + m, 13, 16 + m], [7, 18 + m, 1, 16.6 + m]], "#d8504e");
      this.flat(c, [[7.6, 3.6], [-2, 1.4, -13, 9 - gust], [-2, 9, 7.8, 8]], hair); this.flat(c, [[8.6, 3.6], [17, 1.6, 27, 7 + gust], [18, 8, 8.4, 8]], hair);
      if (out) { this.line(c, [[-6, -2], [-1, 2, 4, 0]], INK, 2.6); this.line(c, [[11, 0], [15, 2, 20, -2]], INK, 2.6); } else {
        const shut = !calm() && this.state === "idle" && this.clock % 3.7 < 0.12;
        this.flat(c, [[-7, -7], [6, -2.4], [1, 2.4], [-5.6, 0.6]], shut ? dim : "#d6f8ff"); this.flat(c, [[21, -7], [10.6, -2.4], [14.4, 2.2], [20, 0]], shut ? dim : "#d6f8ff");
        if (!shut) { dot(this, c, 0.8, -1.6, 2.2, "#1557c8"); dot(this, c, 15, -1.8, 2.1, "#1557c8"); dot(this, c, 1.2, -1.6, 1, INK); dot(this, c, 14.8, -1.8, 1, INK); }
      }
      this.flat(c, [[-13, -14], [-4, -13, 7.4, -4.6], [6.4, -0.6], [-3, -6.4, -10, -5.6]], "#121a44"); this.flat(c, [[26, -14], [18, -13, 9.6, -4.6], [10.4, -0.6], [18, -6.4, 23.4, -5.8]], "#121a44");
      this.line(c, [[7.4, -1], [12, 3, 7, 4.2]], tint(skin, -0.6), 2.2); this.line(c, [[7, -8], [8.4, -5]], tint(skin, -0.6), 1.8);
      // bronze circlet with one upright, a bead of jade in it
      this.shape(c, [[2, -16], [-1, -27, 7, -39], [15, -27, 13, -16]], this.cel(0, 0, 14, 0, dull, P.crest, 0.4), 3.2);
      this.shape(c, [[-17, -11], [3, -23, 23, -12], [23, -5], [3, -15, -16, -4]], this.cel(-16, 0, 23, 0, dull, P.crest, 0.4), 3.2);
      this.ball(c, 7, -19.6, 3.8, "#36c98c", 2.6); for (const p of [[-10, -11], [-3, -15], [17, -12.6]]) dot(this, c, p[0], p[1], 1.5, "#7a4a1c");
      loop(-19, 0, 1.06, 0.2 + gust * 0.03);
    });
    if (held && this.mode === "ink") {
      // lightning looking for the blade
      const tick = calm() ? 1 : Math.floor(this.clock * 8) % 6, tip = (d) => [r.wx + Math.cos(r.wa) * d, r.wy + Math.sin(r.wa) * d];
      if (tick < 3) { const p = tip(64 + tick * 14), z = tick % 2 ? 1 : -1; for (const [w, col] of [[6, "#2f8cff"], [2.4, "#ffffff"]]) this.line(c, [p, [p[0] + 9 * z, p[1] - 9], [p[0] + 6 * z, p[1] - 14], [p[0] + 18 * z, p[1] - 22], [p[0] + 14 * z, p[1] - 29], [p[0] + 26 * z, p[1] - 38]], col, w); }
    }
    surf(this, c, S, 112);
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      const up = [], rev = [], twig = (u, s) => [[u, 6 * s], [u + 3, 17 * s, u + 25, 20 * s], [u + 14, 13 * s, u + 13, 6 * s]];
      for (const u of [30, 54, 78]) up.push(...twig(u, -1));
      for (const u of [66, 42]) rev.push([u + 13, 6], [u + 14, 13, u + 25, 20], [u + 3, 17, u, 6]);
      if (this.mode === "ink") for (const [w, al] of [[30, 0.12], [18, 0.18]]) { c.globalAlpha = this.alpha * al; this.line(c, [[20, 0], [108, 0]], "#58b8ff", w); c.globalAlpha = this.alpha; }
      this.shape(c, [[12, -6.4], ...up, [100, -7], [110, -5, 122, 0], [110, 5, 100, 7], ...rev, [12, 6.4]], this.cel(0, -9, 0, 9, "#f2f9ff", "#9db4d8", 0.5), 3.8);
      this.line(c, [[16, 0], [108, 0]], "#2f8cff", 2.8); for (const u of [24, 44, 64, 84]) this.line(c, [[u, -2.6], [u + 5, 0], [u, 2.6]], "#2f8cff", 1.8);
      // bronze hilt with a ring
      c.beginPath(); c.arc(-28, 0, 6.6, 0, Math.PI * 2); this.shape(c, null, BRONZE, 3.6); dot(this, c, -28, 0, 2.6, INK);
      this.shape(c, [[-23, -4], [10, -4.6], [10, 4.6], [-23, 4]], "#1d3f86", 3.6);
      if (this.mode === "ink") for (let i = -19; i < 7; i += 6) this.line(c, [[i, -3.2], [i + 3, 3.2]], "#f4fcff", 1.8);
      this.shape(c, [[8, -5], [6, -15, 17, -14], [15, -8, 18, 0], [15, 8, 17, 14], [6, 15, 8, 5]], this.cel(0, -14, 0, 14, "#ffd886", BRONZE, 0.45), 3.4);
    });
  },
});
/* the sea follows the blade: a breaking wave from overhead down to the edge */
function surf(f, c, S, len) {
  if (f.state !== "attack" || f.t < 0.19 || f.t > 0.46 || calm()) return;
  const r = S.r, sh = S.spine(6, S.B.spine - 7), tip = [r.wx + Math.cos(r.wa) * len, r.wy + Math.sin(r.wa) * len], R = Math.hypot(tip[0] - sh[0], tip[1] - sh[1]), a1 = Math.atan2(tip[1] - sh[1], tip[0] - sh[0]);
  const s = Math.max(-2.3, a1 - 2.5), a0 = lerp(s, a1, clamp((f.t - 0.28) / 0.18, 0, 1)), n = 18, on = (a, d) => [sh[0] + Math.cos(a) * d, sh[1] + Math.sin(a) * d], arc = (k) => { const o = []; for (let i = 0; i <= n; i++) { const e = i / n; o.push(on(lerp(a0, a1, e), R - 42 * Math.sin(e * 2.3) * k)); } return o; };
  const rim = arc(0), inn = arc(1).reverse(), crest = [rim[0]];
  for (let i = 1; i <= 7; i++) {                       // foam claws, hooked forward
    const e0 = (i - 1) / 7, e = i / 7, w = 6 + 16 * Math.sin(e * 2.4), a = lerp(a0, a1, e), b = lerp(a0, a1, (e0 + e) / 2);
    crest.push([...on(b, R + w), ...on(a + 0.05 * (a1 - a0), R + w * 0.7)], [...on(a, R + w * 0.3), ...on(a - 0.02, R)]);
  }
  f.shape(c, [...crest, inn[0], ...soft(inn)], DEEP, 4);
  f.flat(c, [...arc(0), ...arc(0.72).reverse()], SEA); f.flat(c, [...arc(0.3), ...arc(0.44).reverse()], PALE);
  f.flat(c, [...crest, ...arc(0.16).reverse()], FOAM); f.line(c, arc(0.58).slice(4), PALE, 2.4);
  const u = clamp((f.t - 0.21) / 0.24, 0, 1);
  if (u > 0.08) for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.32, d = (22 + (i * 17) % 26) * easeOut(u); f.ball(c, tip[0] + Math.cos(a) * d, tip[1] + Math.sin(a) * d + u * u * 34, (3 + (i * 5) % 4) * (1 - u * 0.6), i % 3 ? FOAM : PALE, 2.8); }
}
/* ===== Nue: ape's face, raccoon dog's hide, tiger's limbs, and a tail with opinions of its own =====
   It undoes the turn of the falling body and lies down flat. Extra numbers of a pose: nk = lean of the neck, jaw = open 0-1;
   kx, ky, ka, km = head of the snake: place, angle, mouth; ax, ay and qx, qy = pull of its curve at the root and at the head; cl = size of the cloud. */
const more = (p, extra) => Object.assign(p, extra);
const num = (v, d) => (v === undefined || v !== v ? d : v);            // an extra number is missing while blending from another enemy
const FUR = "#4a3f8f", NIGHT = "#2a2358", TIGER = "#f08a2c", RUST = "#a84a1c", STRIPE = "#26143a", SICK = "#f0ee3c", SCALE = "#46b87a", MOSS = "#1f6f5a";
/* a limb with tiger stripes from both edges */
const striped = (f, c, a, b, w0, w1, col, dark, bulge, at) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.6));
    for (const u of at) { const x = L * u, w = lerp(w0, w1, u); f.flat(c, [[x - 3.4, -w], [x + 3, -w], [x + 3.6, -w * 0.2, x - 1, w * 0.2], [x, -w * 0.4, x - 3.4, -w]], STRIPE); f.flat(c, [[x + 2, w], [x + 7.4, w], [x + 7, w * 0.4, x + 4, w * 0.15], [x + 4, w * 0.6, x + 2, w]], STRIPE); }
  });
};
defineFoe({
  id: "nue", level: "n1", temper: "quick", name: "鵺", sub: "NUE · THE NIGHT CHIMERA", call: "IT", size: 1.16,
  intro: "Ape, raccoon dog, tiger, snake: it was put together like a difficult kanji. An emperor lost his sleep over it. Try reading it one part at a time.",
  colors: { foe: "#7d6bff", deep: "#33248a", glow: "#e4deff", slab: "#251a5e", under: "#0a0718", name: "#f6f37a" },
  palette: { robe: "#4a3f8f", trim: "#f08a2c", skin: "#d9655c", helm: "#2a2358", crest: "#f0ee3c", cloth: "#7d6bff" },
  crest: [
    { fill: "#46b87a", stroke: "#140d1c", "stroke-width": "3", d: "M74 40Q100 30 92 8 88-6 70-4L46-6Q38-10 44-16 60-26 82-20 108-12 108 14 108 40 84 52Z" },
    { fill: "#f0ee3c", stroke: "#140d1c", "stroke-width": "2", d: "M62-16A4 4 0 1 0 62-8 4 4 0 1 0 62-16Z" },
    { fill: "#e8484a", d: "M44-8 32-4 24-8 30-2 26 4 34 0 46-4Z" },
    { fill: "#f7f4ff", stroke: "#140d1c", "stroke-width": "2.5", d: "M50 2 38-6 34 6 18 0 20 14 2 14 10 28-6 36 6 46-4 58 10 62 6 78 20 76 24 92 38 86 50 100 62 86 76 92 80 76 94 78 90 62 104 58 94 46 106 36 90 28 98 14 80 14 82 0 66 6 62-6Z" },
    { fill: "#a79be0", d: "M50 2 62-6 66 6 82 0 80 14 98 14 90 28 106 36 94 46 104 58 90 62 94 78 80 76 76 92 62 86 50 100Z", opacity: ".55" },
    { fill: "#dd6a60", stroke: "#140d1c", "stroke-width": "2.5", d: "M50 22Q40 10 27 18 16 28 22 44 18 62 30 76 40 88 50 88 60 88 70 76 82 62 78 44 84 28 73 18 60 10 50 22Z" },
    { fill: "#8a2f48", d: "M50 22Q60 10 73 18 84 28 78 44 82 62 70 76 60 88 50 88Z", opacity: ".55" },
    { fill: "#f3ab94", d: "M50 50Q72 50 72 66 68 84 50 85 32 84 28 66 28 50 50 50Z" },
    { fill: "#26143a", d: "M22 28 48 40V50Q34 56 24 44ZM78 28 52 40V50Q66 56 76 44Z" },
    { fill: "#f0ee3c", d: "M28 37 46 45Q42 53 34 50 28 46 28 37ZM72 37 54 45Q58 53 66 50 72 46 72 37Z" },
    { fill: "#140d1c", d: "M37 42 41 44 39 50 36 48ZM63 42 59 44 61 50 64 48ZM43 55 48 58 46 60ZM57 55 52 58 54 60ZM30 63Q50 68 70 63 68 80 50 81 32 80 30 63Z" },
    { fill: "#fffaf0", d: "M33 65Q50 69 67 65L66 69Q50 73 34 69ZM34 66 38 78 42 68ZM66 66 62 78 58 68Z" },
  ],
  build: { leg: [28, 27], arm: [41, 41], spine: 60, neck: 14, chains: [], gap: 118, size: 1, hop: 40 },
  poses: {
    idle:   more(pose(-42, -62, 0.84, 0, 42, -24, 0.06, -8, -22, -64, -22, 14, -26), { nk: 1.15, jaw: 0.15, kx: -28, ky: -164, ka: 0.12, km: 0.35, ax: -60, ay: 12, qx: -96, qy: 40, cl: 1 }),
    coil:   more(pose(-48, -46, 1.16, 0.1, 30, -22, 0.06, -10, -22, -72, -22, 4, -26), { nk: 1.35, jaw: 0, kx: -62, ky: -136, ka: 0.0, km: 0.1, ax: -50, ay: 4, qx: -66, qy: 30, cl: 1.06 }),
    dash:   more(pose(-18, -62, 0.98, -0.1, 66, -126, -0.7, -44, -26, -66, -40, 52, -142), { nk: 1.0, jaw: 1, kx: -40, ky: -150, ka: -0.1, km: 1, ax: -76, ay: -10, qx: -60, qy: -8, cl: 0.9 }),
    strike: more(pose(-14, -58, 1.06, 0.05, 98, -66, 0.5, 4, -6, -56, 0, 96, -104), { nk: 1.2, jaw: 1, kx: 98, ky: -140, ka: 0.6, km: 1, ax: -84, ay: -78, qx: -86, qy: -66, cl: 0.9 }),
    follow: more(pose(-12, -50, 1.16, 0.12, 92, -36, 0.9, 6, 0, -56, 0, 94, -66), { nk: 1.3, jaw: 0.5, kx: 104, ky: -120, ka: 0.8, km: 0.2, ax: -84, ay: -84, qx: -78, qy: -80, cl: 0.94 }),
    hit:    more(pose(-44, -62, 0.38, -0.4, 26, -92, -0.6, -8, -24, -62, -22, 0, -132), { nk: 0.35, jaw: 0.9, kx: -96, ky: -134, ka: -0.7, km: 0.9, ax: -52, ay: 14, qx: -48, qy: 38, cl: 0.95 }),
    win:    more(pose(-34, -60, 0.3, -0.22, 26, -92, 1.7, -4, -22, -62, -22, 30, -166), { nk: 0.75, jaw: 1, kx: -66, ky: -176, ka: 0.3, km: 0.8, ax: -66, ay: -6, qx: -54, qy: 34, cl: 1.08 }),
    fall:   more(pose(-88, -17, 1.42, 0.42, 40, 3, 0, -44, 6, -112, 7, 22, 2), { nk: 0.95, jaw: 0.35, kx: -132, ky: 0, ka: 0.12, km: 0.5, ax: -62, ay: -46, qx: -52, qy: -10, cl: 0 }),
  },
  draw(c, S) {
    const { r, B, P, spine } = S, lie = clamp(-r.tilt / 1.45, 0, 1), still = calm(), now = still ? 0.6 : this.clock, t = this.t, atk = this.state === "attack", out = this.state === "defeat" && t > 0.4, rest = this.state === "idle";
    const dimT = hexTint(TIGER, -0.4), dimR = hexTint(RUST, -0.4), jaw = num(r.jaw, 0.2), nk = num(r.nk, 1.1), cl = num(r.cl, 1), pale = "#8b7fd0";
    const roll = wave(this, 1.5), laugh = this.state === "win" ? Math.abs(wave(this, 8)) : 0;
    c.save(); c.rotate(-r.tilt);
    // the cloud stays where it is when the beast jumps out of it
    const home = atk ? -this.offset(r) : 0, down = -r.lift;
    const cloud = (front) => { if (cl > 0.03) this.at(c, home - 10, down, 0, () => {
      const k = cl * (atk ? 1 : 1 + roll * 0.015); c.scale(k, 0.4 + k * 0.6);
      const p = (i) => wave(this, 2.2, i * 1.9) * 2.6;
      if (!front) {
        this.shape(c, [[-92, -4], [-116, -8, -112 + p(0), -20], [-104, -28, -98, -19], [-94, -34 + p(1), -74, -30], [-64, -48 + p(2), -40, -38], [-20, -50 + p(3), 4, -38], [28, -48 + p(4), 44, -32], [66, -36 + p(5), 70, -18], [84, -24, 92 + p(1), -14], [90, -2, 72, -4]], this.cel(0, -44, 0, 0, "#4b3da6", "#2b2166", 0.45), 4);
        this.line(c, [[-60, -34], [-50, -42, -40, -34]], P.cloth, 2.6); this.line(c, [[14, -36], [28, -42, 36, -30]], P.cloth, 2.6);
      } else {
        this.shape(c, [[-94, -3], [-98, -16 + p(2), -78, -17], [-66, -28 + p(0), -48, -19], [-32, -29 + p(4), -14, -19], [4, -30 + p(1), 20, -18], [38, -26 + p(3), 52, -15], [72, -18 + p(5), 74, -5], [60, 6, 40, 2], [18, 9, -6, 3], [-32, 9, -52, 3], [-78, 8, -94, -3]], this.cel(0, -24, 0, 6, "#241b52", "#130d2c", 0.5), 4);
        for (const [x, y, s] of [[-66, -8, 1], [-22, -8, -1], [22, -7, 1], [54, -5, -1]]) this.line(c, [[x - 11 * s, y + 3], [x - 8 * s, y - 9, x + 3 * s, y - 7], [x + 11 * s, y - 3, x + 4 * s, y + 3], [x - 2 * s, y + 4, x - 1 * s, y - 1]], P.cloth, 2.4);
      }
    }); };
    cloud(false);
    if (this.state === "defeat" && t > 0.62) for (let i = 0; i < 6; i++) {      // what is left of it
      const u = clamp((t - 0.62 - i * 0.03) / 0.55, 0, 1); if (u < 1) this.ball(c, -80 + i * 28 + (i - 2.5) * 10 * u, down - 14 - u * (14 + (i * 7) % 12), 13 * (1 - u), "#33277c", 3.4);
    }
    if (atk && t > 0.09 && t < 0.4 && !still) for (let i = 0; i < 5; i++) { const u = clamp((t - 0.09) / 0.3, 0, 1); this.ball(c, r.hx - 34 - i * 19, r.hy + 26 - i * 7 + (i % 2) * 14, (13 - i * 1.7) * (1 - u), i % 2 ? "#4b3da6" : "#241b52", 3.4); }

    const paw = (p, a, col, k = 1) => this.at(c, p[0], p[1], a, () => {
      c.scale(k, k);
      for (const y of [-5.4, 0, 5.4]) this.shape(c, [[9, y - 3.2], [21, y - 5.4, 27, y + 4.4], [17, y + 2.4, 9, y + 3]], "#fff6dc", 2.8);
      this.shape(c, [[-7, -7], [1, -12, 9, -8.6], [16, -8, 15, -3], [18, 0, 15, 3], [16, 8, 9, 8.6], [1, 10, -7, 7], [-11, 0, -7, -7]], col, 3.6);
      this.line(c, [[8, -3], [14, -2.8]], INK, 1.7); this.line(c, [[8, 3], [14, 3]], INK, 1.7);
    });
    const leg = (fx, fy, side, col, dark) => {
      const hip = spine(side > 0 ? 8 : 2, 4), kn = joint(hip[0], hip[1], fx - 3, fy - 9, B.leg[0], B.leg[1], -1); if (lie > 0.4) kn[1] = Math.min(kn[1], -2);
      striped(this, c, kn, [fx - 3, fy - 8], 9.6, 7, col, dark, 1.1, [0.3, 0.66]); paw([fx, fy - 7], 0.05 + (lie > 0.5 ? 0.1 : 0), col, 0.92);
      striped(this, c, hip, kn, 17, 11, col, dark, 1.16, [0.42, 0.74]);
    };
    const armTo = (sx, to, col, dark, a) => {
      const sh = spine(sx, B.spine - 8), d = Math.hypot(to[0] - sh[0], to[1] - sh[1]) || 1, h = mid(sh, to, Math.min(1, 81 / d)), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], 1);
      striped(this, c, el, h, 10.5, 7.6, col, dark, 1.14, [0.24, 0.5, 0.76]); striped(this, c, sh, el, 14, 10, col, dark, 1.1, [0.55, 0.8]);
      paw(h, a, col, 1.12); return { sh, el, h };
    };
    const tuft = (x, y, a, k, col) => this.at(c, x, y, a, () => { c.scale(k, k); this.shape(c, [[-17, 2], [-16, -17, 1, -18], [17, -16, 18, 2], [21, 14], [11, 9], [9, 21], [1, 11], [-6, 21], [-9, 9], [-20, 15]], this.cel(-16, 0, 18, 0, NIGHT, col, 0.4), 3.6); this.line(c, [[-5, -4], [-5, 5]], INK, 1.7); this.line(c, [[5, -3], [7, 6]], INK, 1.7); });

    armTo(-4, [r.ox, r.oy], dimT, dimR, atk && t > 0.1 && t < 0.6 ? r.wa - 0.25 : this.state === "win" ? -1.1 + laugh * 0.2 : this.state === "hit" ? -0.8 : 0.06);
    leg(r.bx, r.by, -1, dimT, dimR);

    // the snake: grows from the rump, thinks for itself
    const sway = rest || this.state === "win" ? wave(this, 0.9) : 0, look = rest ? wave(this, 0.55, 1) : 0;
    const b0 = spine(-14, 0), h0 = [num(r.kx, -30) + sway * 11, num(r.ky, -150) + (rest ? wave(this, 1.7) * 5 : 0)], c1 = [b0[0] + num(r.ax, -60) - sway * 6, b0[1] + num(r.ay, 0)], c2 = [h0[0] + num(r.qx, -60) + sway * 10, h0[1] + num(r.qy, 20) + look * 9], pts = [], ws = [], n = 16;
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u, q = (k) => v * v * v * b0[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * h0[k], z = Math.sin(u * 9 - now * 2.2) * 6 * Math.sin(Math.PI * u) * (1 - lie);
      pts.push([q(0) + z * 0.4, q(1) + z]); ws.push(lerp(10.5, 6.6, Math.min(1, u * 1.25)) + (u > 0.88 ? (u - 0.88) * 12 : 0));
    }
    const O = sides(pts, ws, lie > 0.5 ? 13 : 1e9), T = { A: O.B, B: O.A, across: (j, k) => O.across(j, 1 - k) };      // A = its back, B = its belly
    this.shape(c, tube(T.A, T.B), SCALE, 4);
    const belly = pts.map((_, i) => T.across(i, 0.72)); this.flat(c, tube(belly, T.B), "#e9e39a");
    const edge = pts.map((_, i) => T.across(i, 0.26)); this.flat(c, tube(edge, T.A), MOSS);
    for (let i = 2; i < n; i += 2) { const m = T.across(i, 0.44), p = T.across(i - 1, 0.3), q = T.across(i + 1, 0.3), o = T.across(i, 0.02); this.flat(c, [o, p, m, q], STRIPE); }
    for (let i = 1; i < n; i += 1) this.line(c, [T.across(i, 0.74), T.across(i, 0.96)], "#b0a050", 1.4);

    // shaggy body: x = towards the belly, -y = towards the head
    this.at(c, r.hx, r.hy, r.torso, () => {
      const z = wave(this, 2.6) * 1.2, f = 1 - lie * 0.35;
      this.shape(c, [[-10, 17], [-22 * f, 15], [-20 * f, 6], [-33 * f, 1], [-23 * f, -7], [(-37 - z) * f, -16], [-25 * f, -21], [(-41 - z) * f, -33], [-28 * f, -37], [(-42 - z) * f, -52], [-27 * f, -53], [(-34 - z) * f, -70], [-17, -66], [-14, -82], [2, -72], [18, -76], [22, -62], [31, -50], [24, -42], [27, -30], [19, -24], [23, -12], [15, -8], [17, 6], [8, 8], [2, 18]], this.cel(-34, 0, 30, 0, NIGHT, FUR, 0.4));
      this.flat(c, [[17, -72], [20, -60], [28, -50], [22, -42], [25, -31], [17, -24], [21, -12], [13, -8], [15, 4], [8, 3], [10, -9], [4, -14], [10, -24], [5, -31], [12, -40], [8, -50], [14, -58]], pale);
      for (const l of [[[-18, -2], [-10, -6], [-16, -11]], [[-22, -24], [-12, -27], [-19, -33]], [[-22, -42], [-11, -44], [-18, -51]], [[-4, -14], [2, -20], [-4, -24]], [[-6, -34], [1, -39], [-5, -44]]]) this.line(c, l, "#7466c8", 2.4);
    });
    leg(r.fx, r.fy, 1, TIGER, RUST);
    const hp = spine(6, 4); tuft(hp[0], hp[1] - 2, r.torso * 0.4 - 0.2, 0.96, FUR);

    // the ape's head
    const base = spine(3, 62), hd = [base[0] + Math.sin(nk) * 24, base[1] - Math.cos(nk) * 24 - laugh * 2];
    const near = () => {
      const thump = this.state === "win" ? wave(this, 8) * 6 : 0, a = armTo(8, [r.wx + thump, r.wy], TIGER, RUST, atk ? r.wa : rest ? 0.06 + Math.max(0, wave(this, 3.1)) * 0.06 : r.wa);
      tuft(a.sh[0], a.sh[1], Math.atan2(a.el[1] - a.sh[1], a.el[0] - a.sh[0]) - Math.PI / 2, 1.05, FUR);
    };
    const reaching = atk && t > 0.1 && t < 0.55; if (!reaching) near();
    this.at(c, hd[0], hd[1], r.head + (rest ? wave(this, 0.8) * 0.05 : 0), () => {
      c.scale(1.16, 1.16);
      const g = wave(this, 2.6, 1), fur = "#fbf9ff", shade = "#aa9fe2", red = P.skin, dim = "#97384a", open = Math.max(jaw, laugh * 0.9);
      // white ruff, dark crown
      this.shape(c, [[6, -26], [-3, -37 - g], [-8, -25], [-22, -32 - g], [-20, -19], [-36, -19], [-27, -9], [-41, -2 + g], [-28, 4], [-39, 15 + g], [-24, 15], [-29, 29], [-15, 24], [-12, 37 + g], [-2, 27], [7, 36 + g], [13, 26], [25, 30], [24, 18], [35, 14], [28, 6], [37, -4 - g], [27, -9], [31, -21], [19, -19], [16, -32 - g]], this.cel(-34, 0, 32, -6, shade, fur, 0.42));
      for (const l of [[[-19, -10], [-28, -4]], [[-19, 4], [-28, 11]], [[-15, 15], [-21, 22]], [[-14, -19], [-18, -25]], [[-6, 22], [-9, 29]], [[6, 24], [6, 30]]]) this.line(c, l, "#8276cc", 2.2);
      this.shape(c, [[-14, -13], [-17, -24], [-8, -20], [-4, -30], [3, -22], [11, -30], [13, -20], [22, -22], [20, -11], [4, -17]], this.cel(-14, 0, 20, 0, NIGHT, FUR, 0.4), 3.2);
      this.shape(c, [[-13, -6], [-26, -14, -25, -1], [-24, 9, -12, 7]], dim, 3.2); this.flat(c, [[-15, -3], [-22, -7, -21, -1], [-20, 5, -14, 4]], "#5e1f38");
      // bare red face, heart-shaped
      const j = open * 7;
      this.shape(c, [[5, -10], [-3, -18, -11, -11], [-17, -3, -12, 6], [-14, 14, -7, 19], [-2, 25 + j, 6, 25 + j], [15, 25 + j, 20, 18], [26, 12, 23, 5], [27, -4, 21, -11], [12, -17, 5, -10]], this.cel(-14, 0, 24, -4, dim, red, 0.36), 3.6);
      this.flat(c, [[6, 3], [21, 2, 21.6, 11], [20, 22 + j, 7, 22.6 + j], [-8, 22 + j, -9, 11], [-9, 3, 6, 3]], "#f3ab94");
      this.line(c, [[-10, 8], [-8, 3, -3, 3]], dim, 1.8); this.line(c, [[23, 8], [21, 3, 17, 3]], dim, 1.8);
      // eyes that nobody slept well after
      this.flat(c, [[-12, -9], [-3, -11, 5, -3.6], [5, 2.6], [-3, 6, -9, 2], [-13, -3, -12, -9]], STRIPE); this.flat(c, [[22, -9], [15, -11, 7.4, -3.6], [7.4, 2.6], [14, 6, 19, 2], [23.4, -3, 22, -9]], STRIPE);
      if (out) for (const x of [-4, 14]) { this.line(c, [[x - 4, -5], [x + 3, 1.4]], SICK, 2.4); this.line(c, [[x + 3, -5], [x - 4, 1.4]], SICK, 2.4); }
      else if (rest && !still && this.clock % 4.3 < 0.13) { this.line(c, [[-9, -2], [-4, 1, 3, -0.6]], SICK, 2); this.line(c, [[9, -0.6], [14, 1, 20, -2]], SICK, 2); }
      else {
        if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.3; dot(this, c, -3.4, -2.6, 9, SICK); dot(this, c, 14.6, -2.6, 8.4, SICK); c.globalAlpha = this.alpha; }
        this.flat(c, [[-9.6, -7], [-3, -7, 3.8, -1.6], [1, 3.4, -4, 2.8], [-10, 1, -9.6, -7]], SICK); this.flat(c, [[20, -7], [15, -7, 8.6, -1.6], [11, 3.4, 15, 2.8], [21, 1, 20, -7]], SICK);
        dot(this, c, -2.2, -1.8, 1.9, INK); dot(this, c, 13.2, -1.8, 1.8, INK);
      }
      this.line(c, [[-13, -11], [-4, -12, 5, -4.4]], INK, 3.4); this.line(c, [[23, -11], [15, -12, 7.6, -4.4]], INK, 3.4);
      this.flat(c, [[1.6, 6], [5, 5, 5.4, 8.4], [3, 8.4, 1.6, 6]], "#5e1f38"); this.flat(c, [[11.4, 6], [8, 5, 7.6, 8.4], [10, 8.4, 11.4, 6]], "#5e1f38");
      // grin, or a scream
      this.flat(c, [[-7, 10.6], [6, 13.6, 20, 10.4], [19, 21 + j * 1.1, 7, 21 + j * 1.1], [-5, 21 + j * 1.1, -7, 10.6]], "#3a0a1e");
      if (open > 0.3) this.flat(c, [[0, 20 + j], [6, 14 + j, 13, 20 + j], [7, 21.6 + j, 0, 20 + j]], "#e0525e");
      this.flat(c, [[-5.6, 11.6], [6, 14.6, 18.8, 11.4], [17.8, 14.8], [6, 17.6, -4.6, 14.8]], "#fffaf0"); for (const x of [2, 6, 10]) this.line(c, [[x, 13], [x, 16]], "#3a0a1e", 1.1);
      this.flat(c, [[-4.8, 12], [0.6, 13.4], [-1.4, 20.6]], "#fffaf0"); this.flat(c, [[12.4, 13.4], [17.6, 12], [15, 20.4]], "#fffaf0");
      if (out) { this.shape(c, [[9, 17 + j], [18, 16 + j], [23, 25 + j, 19, 32 + j], [13, 34 + j, 11, 27 + j]], "#e0525e", 2.8); this.line(c, [[14, 19 + j], [16, 28 + j]], "#8a1f3e", 1.6); }
      this.flat(c, [[1, 21 + j], [2.6, 16.6 + j], [4.4, 21 + j]], "#fffaf0"); this.flat(c, [[9.6, 21 + j], [11.4, 16.6 + j], [13, 21 + j]], "#fffaf0");
    });
    if (reaching) near();

    // the snake's head, always in front
    this.at(c, h0[0], h0[1], num(r.ka, 0) + look * 0.3, () => {
      const hiss = rest ? Math.max(0, wave(this, 1.3)) * 0.4 : 0, m = clamp(num(r.km, 0.3) + hiss, 0, 1) * 0.62, flick = still ? 1 : clamp(Math.sin(now * 7) * 1.6 + 0.5, 0, 1);
      c.scale(1.12, 1.12);
      if (!out) { const l = 15 + flick * 11; this.line(c, [[14, 3], [l + 8, 4 + m * 7]], INK, 5); this.line(c, [[14, 3], [l + 8, 4 + m * 7], [l + 15, m * 7]], "#e8324a", 2.6); this.line(c, [[l + 8, 4 + m * 7], [l + 15, 8 + m * 7]], "#e8324a", 2.6); }
      this.at(c, 0, 2, m, () => { this.shape(c, [[-7, 0], [6, -1], [23, 0], [27, 3, 22, 6], [8, 10, -6, 7]], this.cel(0, 0, 0, 9, "#e9e39a", "#b0a050", 0.5), 3.4); this.flat(c, [[3, 0], [22, 0.6], [20, 3], [4, 4]], "#c23a52"); });
      this.at(c, 0, 0, -m * 0.55, () => {
        this.flat(c, [[4, 1], [22, 3], [18, 7], [5, 6]], "#8a1f3e");
        this.shape(c, [[-9, 6], [-15, -1, -10, -9], [-3, -15, 6, -11], [18, -9, 27, -3], [31, 1, 26, 4], [12, 5, 2, 6]], this.cel(0, -12, 0, 6, SCALE, MOSS, 0.62), 3.6);
        this.flat(c, [[17, 4], [19.4, 4 + 9 * clamp(m * 2.4, 0.2, 1)], [21.6, 4]], "#fffaf0"); this.flat(c, [[22, 4], [23.8, 4 + 6 * clamp(m * 2.4, 0.2, 1)], [25.4, 3.6]], "#fffaf0");
        this.flat(c, [[-8, -7], [-1, -12, 5, -9], [0, -7], [-3, -2]], STRIPE); dot(this, c, 25, -1.4, 1, INK);
        if (out) { this.line(c, [[6, -7], [12, -1]], INK, 2.2); this.line(c, [[12, -7], [6, -1]], INK, 2.2); }
        else { this.flat(c, [[4, -8], [11, -7, 14, -3], [7, 0, 4, -8]], SICK); this.line(c, [[9, -6.4], [9.4, -2.6]], INK, 2); this.line(c, [[2, -9.4], [9, -9, 15, -3.4]], INK, 2.6); }
      });
    });
    cloud(true);
    // four furrows in the air, and the marks of two fangs
    if (atk && t > 0.2 && t < 0.38 && this.mode === "ink" && !still) {
      const u = clamp((t - 0.2) / 0.08, 0, 1); c.globalAlpha = this.alpha * clamp((0.38 - t) / 0.1, 0, 1);
      for (let i = 0; i < 4; i++) { const x = 92 + i * 11, y0 = -128 + i * 7, y1 = lerp(y0 + 20, -34 + i * 5, u); this.flat(c, [[x, y0], [x + 22, (y0 + y1) / 2, x - 6, y1], [x + 9, (y0 + y1) / 2, x, y0]], i % 2 ? "#ffffff" : "#cfc6ff"); }
      c.globalAlpha = this.alpha;
    }
    c.restore();
  },
});
}
