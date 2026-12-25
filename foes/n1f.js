/* ============================================================
   Kanji Duel — the last two of N1: Yatagarasu, the crow of the sun, and Otohime, the princess under the sea
   Some poses carry extra numbers of their own (tx, ty = third foot, wa/wi and oa/oi = outer and inner feathers of a wing …).
   ============================================================ */
"use strict";

{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
/* the falling body is turned; this leads back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };

/* ===== Yatagarasu: three legs, wings like a torn cloak, the sun behind its head ===== */
/* angular feather along +x; s = -1 puts the lit side below */
const blade = (f, c, x, y, a, L, w, col, lit, s = 1, ink = 3.2) => f.at(c, x, y, a, () => {
  c.scale(1, s);
  f.shape(c, [[0, -w * 0.5], [L * 0.5, -w], [L * 0.86, -w * 0.86], [L, w * 0.1], [L * 0.87, w * 0.35], [L * 0.82, w * 0.95], [L * 0.45, w], [0, w * 0.5]], col, ink);
  if (lit) f.flat(c, [[2, -w * 0.2], [L * 0.5, -w * 0.72], [L * 0.84, -w * 0.6], [L * 0.94, w * 0.06], [L * 0.5, w * 0.06]], lit);
});
/* wing from shoulder to wrist; feathers turn from a0 at the wrist to a1 at the shoulder. s = 1 on the front side, -1 behind */
const crowWing = (f, c, sh, wr, a0, a1, L, s, C) => {
  const dx = wr[0] - sh[0], dy = wr[1] - sh[1], d = Math.hypot(dx, dy) || 1, el = [sh[0] + dx * 0.5 + dy / d * 9 * s, sh[1] + dy * 0.5 - dx / d * 9 * s];
  const on = (m) => (m < 0.5 ? [lerp(wr[0], el[0], m * 2), lerp(wr[1], el[1], m * 2)] : [lerp(el[0], sh[0], m * 2 - 1), lerp(el[1], sh[1], m * 2 - 1)]);
  const row = (n, len, short, w, col, lit) => { for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), p = on(Math.pow(u, 1.35) * 0.94); blade(f, c, p[0], p[1], lerp(a0, a1, Math.pow(u, 0.85)), len * (1 - u * short), w, i % 2 ? col[1] : col[0], lit, s); } };
  row(7, L, 0.3, 10.4, C.long, C.longLit); if (f.mode === "ink") { row(5, L * 0.6, 0.25, 9.8, C.cover, C.coverLit); row(4, L * 0.32, 0.2, 8, C.small, C.smallLit); }
  f.limb(c, el, wr, 8, 6.4, C.small[0], 1.05); f.limb(c, sh, el, 10, 8.4, C.small[0], 1.05);
  f.at(c, wr[0], wr[1], Math.atan2(dy, dx), () => f.shape(c, [[-9, -6], [4, -8], [15, -4 * s], [5, 6], [-8, 6]], "#ffb52e", 3));       // golden bend of the wing
};
/* the sun: hard flames that all lean one way */
const sun = (f, c, rad, k, spin, C) => {
  const ring = (n, r0, r1, off) => { const p = []; for (let i = 0; i < n; i++) { const a = off + i * Math.PI * 2 / n, w = Math.PI * 2 / n, R = r0 + (r1 - r0) * (i % 2 ? 0.66 : 1); p.push([Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a + w * 0.62) * lerp(r0, R, 0.55), Math.sin(a + w * 0.62) * lerp(r0, R, 0.55)], [Math.cos(a + w * 1.12) * R, Math.sin(a + w * 1.12) * R], [Math.cos(a + w * 0.92) * (r0 + (R - r0) * 0.25), Math.sin(a + w * 0.92) * (r0 + (R - r0) * 0.25)]); } return p; };
  f.shape(c, ring(14, rad, rad * (1.3 + 0.16 * k), spin), C[0], 3.8);
  f.flat(c, ring(14, rad * 0.94, rad * (1.14 + 0.1 * k), spin + 0.05), C[1]);
  dot(f, c, 0, 0, rad * 0.97, INK); dot(f, c, 0, 0, rad * 0.9, C[1]); dot(f, c, 0, 0, rad * 0.8, C[2]); dot(f, c, 0, 0, rad * 0.6, C[3]);
};
const DAY = ["#ff5a1c", "#ffa526", "#ffd34f", "#ffeda6"], DUSK = ["#a8331d", "#d0602a", "#e58a3a", "#f0a850"];
/* loose feather: position, turn, size */
const plume = (f, c, x, y, a, k, i) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[-13, 0], [-4, -6], [8, -5], [15, 1], [7, 3], [5, 6], [-5, 5]], i % 2 ? "#4a3a94" : "#2f3272", 3); f.line(c, [[-17, 0], [9, 0]], "#97a4ff", 1.6); });

defineFoe({
  id: "yatagarasu", level: "n1", temper: "quick", name: "八咫", sub: "YATAGARASU · THE SUN CROW", call: "IT", size: 1.14,
  intro: "It once led an emperor out of the wilderness, one leg each for heaven, earth and man. It also knows the way to the right answer. It is not telling.",
  colors: { foe: "#ff6a1f", deep: "#8a2a0c", glow: "#ffe2a0", slab: "#33245f", under: "#140f24", name: "#ffe3a0" },
  palette: { robe: "#31306b", trim: "#ffb52e", skin: "#ffb52e", helm: "#1f1c42", crest: "#ff7a24", cloth: "#ff6a1f" },
  crest: [
    { fill: "#ff5a1c", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 -20.4 61 -7.5 77.6 -14.9 79.4 1.7 97.8 3.5 92.3 20.1 107 31.1 94.2 42.2 101.5 58.7 85 62.4 81.3 80.8H18.7L15 62.4 -1.5 58.7 5.8 42.2 -7 31.1 7.7 20.1 2.2 3.5 20.6 1.7 22.4 -14.9 39 -7.5Z" },
    { fill: "#ffd34f", d: "M50 -5.7A40.5 40.5 0 1 0 50 75.3 40.5 40.5 0 1 0 50 -5.7Z" },
    { fill: "#ffeda6", d: "M50 3.5A31.3 31.3 0 1 0 50 66.1 31.3 31.3 0 1 0 50 3.5Z" },
    { fill: "#1f1c42", stroke: "#140d1c", "stroke-width": "2.4", d: "M53.7 4.4 80.6 -4 75.5 7.8 94 9.4 80.6 19.5 95.7 29.6 80.6 33 90.6 46.4 80.6 48.1 92.3 61.5 83.9 63.2 89 80H31.8L38.6 64.9 31.8 56.5 43.6 46.4Z" },
    { fill: "#6242b0", d: "M60.4 5.2 77.2 0.2 72.2 10.3 85.6 12 75.5 19.5 85.6 27.9 73.8 31.3 68.8 16.2Z" },
    { fill: "#9aa6e4", stroke: "#140d1c", "stroke-width": "2.4", d: "M47 11.1Q21.8 6.1 11.7 26.2 5 38 7.5 51.4 16.7 38 31.8 38L48.6 36.3Z" },
    { fill: "#565f98", d: "M47 26.2Q23.4 21.2 8.3 48.1 16.7 37.2 31.8 37.2L48.6 35.5Z" },
    { fill: "#444c80", stroke: "#140d1c", "stroke-width": "2.4", d: "M20.1 42.2 47 37.2 48.6 48.1 31.8 49.8Z" },
    { fill: "#31306b", stroke: "#140d1c", "stroke-width": "2.4", d: "M35.2 14.5Q45.3 1 60.4 2.7 77.2 6.1 78.9 24.6 78.9 41.4 65.4 51.4L47 48.1 38.6 41.4 43.6 34.6 33.5 31.3 41.9 24.6Z" },
    { fill: "#4a6bd0", d: "M38.6 13.6Q47 3.6 60.4 4.4 70.5 6.1 73.8 14.5L53.7 11.1Z" },
    { fill: "#ff6a1f", d: "M43.6 34.6 75.5 41.4 62.1 43.9 45.3 40.5Z" },
    { fill: "#140d1c", d: "M40.2 21.2 67.1 12.8 68.8 27.9 58.7 35.5 41.9 31.3Z" },
    { fill: "#ffd34f", d: "M42.8 24.6 64.6 17.8 64.6 27.1 57 32.1 44.4 29.6Z" },
    { fill: "#140d1c", d: "M53.7 20.4A4.2 4.2 0 1 0 53.7 29.6 4.2 4.2 0 1 0 53.7 20.4Z" },
    { fill: "#8ea2ff", d: "M38.6 21.2 68.8 7.8 70.5 13.6 40.2 25.4Z" },
    { fill: "#f7efdc", stroke: "#140d1c", "stroke-width": "2", d: "M35.2 61.5Q58.7 73.3 87.3 58.2L89.8 66.6Q60.4 81.7 31.8 69.9Z" },
    { fill: "#d8362c", d: "M43.6 64.9 48.6 66.6 47 75.8 41.9 74.1ZM57 68.2 62.1 67.4 63.8 76.6 57.9 77.5ZM70.5 65.7 75.5 63.2 78.9 71.6 73.8 74.1Z" },
  ],
  build: { leg: [31, 37], arm: [30, 30], spine: 50, neck: 18, chains: [], gap: 124, size: 1, hop: 44, drop: [64, -19, 0] },
  poses: {
    idle:   more(pose(-4, -70, 0.08, 0, 46, -113, 0.72, 42, 0, -40, 0, -58, -130), { wi: 1.45, oa: 2.62, oi: 1.75, tx: 2, ty: 0, g: 0, jaw: 0 }),
    coil:   more(pose(-16, -54, 0.34, 0.05, 22, -144, -0.85, 38, 0, -52, 0, -66, -132), { wi: 0.5, oa: 3.85, oi: 2.5, tx: -6, ty: 0, g: 0, jaw: 0.2 }),
    dash:   more(pose(-4, -84, 0, 0.1, 30, -160, -0.95, 44, -66, 14, -34, -60, -160), { wi: 0.3, oa: 4.0, oi: 2.7, tx: 40, ty: -44, g: 0.7, jaw: 0.6 }),
    strike: more(pose(16, -80, -0.42, 0.55, 44, -150, -0.28, 82, -98, 74, -40, -66, -150), { wi: 1.0, oa: 3.5, oi: 2.2, tx: 90, ty: -69, g: 1, jaw: 1 }),
    follow: more(pose(16, -68, -0.3, 0.5, 46, -128, 0.1, 78, -74, 64, -16, -62, -134), { wi: 1.2, oa: 3.2, oi: 2.0, tx: 84, ty: -44, g: 1, jaw: 0.9 }),
    hit:    more(pose(-14, -68, -0.42, -0.2, 26, -122, 0.1, 44, -20, -40, 0, -68, -104), { wi: 1.3, oa: 2.7, oi: 1.9, tx: 2, ty: 0, g: 0.6, jaw: 0.8 }),
    win:    more(pose(-6, -72, -0.12, -0.3, 44, -140, -0.2, 20, 0, -38, 0, -62, -144), { wi: 1.2, oa: 3.35, oi: 2.0, tx: 56, ty: -76, g: 1, jaw: 1 }),
    fall:   more(pose(19, -44, -0.1, -0.12, 6, -122, -1.9, 62, -36, 52, 4, -8, -76), { wi: -1.2, oa: 1.42, oi: 1.35, tx: 68, ty: -14, g: 0.6, jaw: 0.35 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, now = calm() ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0, lie = lying(r), base = P.robe, night = P.helm, gold = P.trim;
    const violet = "#6242b0", blue = "#4a6bd0", pale = "#9aa8ff", out = this.state === "defeat" && this.t > 0.4;
    const flare = atk ? clamp(Math.min(atk / 0.1, (0.7 - atk) / 0.2), 0, 1) : this.state === "win" ? 1 : 0;
    // the sun leaves its place when the crow falls
    const gone = this.state === "defeat" ? clamp(1 - this.t / 0.12, 0, 1) : 1;
    if (gone > 0) { const o = spine(1, B.spine + 11); this.at(c, o[0], o[1], 0, () => { c.scale(gone, gone); sun(this, c, 49, 0.6 + flare + wave(this, 7) * 0.12, now * 0.35, DAY); }); }
    const N = { long: [base, "#3a3480"], longLit: "#4650a8", cover: [violet, "#54389a"], coverLit: "#8562d8", small: [blue, "#3d58b4"], smallLit: "#86a2ff" };
    const D = { long: [night, "#28234f"], longLit: "#36347a", cover: ["#432d80", "#392668"], coverLit: "#5c42a0", small: ["#33488f", "#2c3d7a"], smallLit: "#5068bc" };
    const flap = wave(this, 1.9) * 0.05;
    crowWing(this, c, spine(14, 48), [r.wx, r.wy], r.wa - flap, r.wi, 58, 1, D);
    // tail
    const root = spine(-14 + lie * 6, 4);
    for (const [a, L, i] of [[2.75, 40, 0], [1.95, 44, 1], [2.5, 50, 0], [2.2, 52, 1]]) blade(this, c, root[0], root[1], lerp(a + r.torso * 0.6, 1.5 + (a - 2.35) * 0.2, lie), L, 9.4, i ? night : base, i ? "#36347a" : "#4650a8", -1);
    crowWing(this, c, spine(-13, 48), [r.ox, r.oy], r.oa + flap, r.oi, 74 * (1 - 0.4 * Math.sin(lie * Math.PI)), -1, N);
    // three legs: golden shanks, feathered thighs
    const leg = (hx, fx, fy, k, metal, plumes, lit) => {
      const hip = spine(hx, 0), g = r.g * clamp(-fy / 12, this.state === "defeat" ? 1 : 0, 1), an = [fx - 6 * g, fy - 14 * (1 - g)], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], 0.8);
      const dir = Math.atan2(an[1] - kn[1], an[0] - kn[0]), dim = tint(metal, -0.45);
      this.at(c, an[0], an[1], g * dir, () => {
        for (const [a, b, L, s] of [[2.72, 2.5, 10, -1], [0.75, 0.85, 12, 1], [0.12, -0.75, 15, 1], [0.38, 0.06, 16, 1]]) this.at(c, 0, 0, lerp(a, b, g), () => {
          c.scale(1, s);
          this.shape(c, [[L - 4, -4.6], [L + 6, -6, L + 11, 2], [L + 12, 6], [L + 4, 2.4, L - 4, 3.8]], "#fff0c0", 2.8);
          this.limb(c, [0, 0], [L, 0], 5, 4.2, metal, 1.02);
        });
      });
      this.limb(c, kn, an, 6.6, 5.6, metal, 1);
      for (const m of [0.34, 0.54, 0.74]) { const x = lerp(kn[0], an[0], m), y = lerp(kn[1], an[1], m), a = dir + 1.57; this.line(c, [[x - Math.cos(a) * 5, y - Math.sin(a) * 5], [x + Math.cos(a) * 5, y + Math.sin(a) * 5]], dim, 2); }
      const t = Math.atan2(kn[1] - hip[1], kn[0] - hip[0]), q = [lerp(hip[0], kn[0], 0.5), lerp(hip[1], kn[1], 0.5)];
      for (const s of [0.42, -0.42, 0]) blade(this, c, q[0], q[1], t + s, 27, 8.4, plumes, lit, 1, 3);
      this.limb(c, hip, [lerp(hip[0], kn[0], 0.62), lerp(hip[1], kn[1], 0.62)], 14, 10.5, plumes, 1.1);
    };
    leg(-13, r.bx, r.by, 0, "#c9781c", night, "#36347a");
    leg(14, r.fx, r.fy, 1, "#e8952a", night, "#36347a");
    if (this.state === "win") this.at(c, r.tx + 15, r.ty - 15, 0, () => sun(this, c, 16, 0.9, -now * 0.8, DAY));
    leg(1, r.tx, r.ty, 2, gold, base, "#4650a8");
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-17, 5], [-28, -12], [-29, -36], [-18, -58], [4, -66], [22, -57], [33, -34], [28, -10], [14, 9], [9, 3], [3, 15], [-3, 4], [-10, 14]], base);
      this.flat(c, [[-16, 4], [-26.4, -12], [-27.4, -36], [-17, -57], [-8, -40], [-13, -14], [-8, 4], [-10, 11]], "#4c3590");
      this.flat(c, [[21, -56], [31.4, -34], [26.6, -11], [14, 6], [16, -16], [21, -34], [12, -52]], blue);
      for (const [x, y] of [[2, -32], [14, -31], [-4, -21], [8, -20], [19, -19], [1, -9], [12, -8]]) this.line(c, [[x - 5, y - 3], [x, y + 4], [x + 5, y - 3]], x > 11 ? "#c3d0ff" : pale, 2.2);
      // shaggy throat
      this.shape(c, [[-18, -70], [-29, -52], [-21, -52], [-24, -40], [-13, -45], [-9, -33], [-1, -43], [6, -30], [12, -42], [22, -33], [22, -45], [33, -44], [24, -56], [18, -72]], night, 3.6);
      this.flat(c, [[4, -68], [17, -70], [23, -56], [29, -46], [20, -48], [19, -39], [11, -46], [6, -36], [4, -48]], "#3f3f8c");
    });
    // the cord of its shrine, with bell and tassels
    this.at(c, r.hx, r.hy, r.torso, () => {
      const sway = wave(this, 2.1) * 0.1 - r.tilt - r.torso * 0.8;
      this.shape(c, [[-25, -55], [0, -37, 27, -54], [28, -46], [2, -27, -26, -46]], "#f7efdc", 3.4);
      for (let i = 0; i < 6; i++) { const x = -20 + i * 8, y = -50.5 + 13.6 * (1 - Math.pow((x - 1) / 27, 2)) - 2; this.line(c, [[x - 2.4, y - 3], [x + 2.4, y + 4]], "#d8362c", 3); }
      for (const [x, L, q] of [[2, 25, 0.16], [17, 22, -0.12]]) this.at(c, x, -36, sway + q, () => {
        this.line(c, [[0, 0], [0, 10]], INK, 5); this.line(c, [[0, 0], [0, 10]], "#d8362c", 2.6);
        this.shape(c, [[-3, 10], [3, 10], [6, L], [2.4, L - 2], [0, L + 3], [-2.4, L - 2], [-6, L]], "#e8402f", 2.8); this.line(c, [[-3.4, 12], [3.4, 12]], gold, 2.6);
      });
      this.ball(c, 10, -34, 6.6, gold, 3); this.line(c, [[5, -33], [15, -33]], "#8a4a10", 1.8); dot(this, c, 10, -30.4, 1.7, INK); dot(this, c, 8, -37, 1.6, "#fff6d0");
    });
    // head: a crow never moves it slowly
    const tick = calm() || this.state !== "idle" ? 0 : [0, 0, 0.16, 0.16, 0, -0.12, -0.12, 0][Math.floor(this.clock * 1.4) % 8];
    this.at(c, S.head[0] + 3, S.head[1] - 1, r.torso * 0.4 + r.head + tick, () => {
      c.scale(1.12, 1.12);
      const jaw = r.jaw * 0.5;
      this.shape(c, [[-4, -17], [-22, -24], [-18, -15], [-31, -14], [-21, -6], [-32, 1], [-19, 3], [-25, 13], [-10, 12], [4, 0]], night, 3.4);
      this.flat(c, [[-6, -16], [-18, -21], [-15, -14], [-26, -12.6], [-16, -8]], violet);
      if (jaw > 0.03) this.shape(c, [[8, -2], [32, 2], [30, 10 + jaw * 14], [8, 8]], "#c8233a", 3);
      this.at(c, 7, 4, jaw, () => { this.shape(c, [[-2, -2], [28, -1], [33, 2], [24, 7], [8, 9], [-3, 7]], "#3d4470", 3.2); this.line(c, [[4, 2], [25, 2]], "#7582c0", 1.8); });
      this.shape(c, [[8, -13], [26, -16, 38, -3], [44, 4, 43, 13], [36, 5], [22, 3], [8, 3]], this.cel(0, -14, 0, 8, "#7f8cc8", "#444c80", 0.5), 3.4);
      this.line(c, [[17, -11], [27, -10, 35, -2]], "#d5dcff", 2.2);
      this.shape(c, [[-17, 7], [-20, -6], [-13, -17], [0, -20], [11, -16], [22, -10], [15, -7], [23, -3], [14, -1], [17, 4], [9, 9], [-4, 14]], base, 3.4);
      this.flat(c, [[-15, 5], [-18, -6], [-12, -15], [-6, -8], [-7, 11]], "#4c3590"); this.flat(c, [[-10, -16], [0, -18.6], [10, -14.6], [17, -10], [2, -12]], blue);
      this.flat(c, [[-4, 1], [-17, 5], [-7, 6], [6, 5.4], [9, 2]], "#ff6a1f");
      if (out) this.line(c, [[-3, -6], [3, -2], [9, -6]], "#ffd34f", 2.6); else if (this.state === "hit") { this.line(c, [[-2, -9], [7, -4], [-1, 0]], "#ffd34f", 2.8); } else {
        const shut = !calm() && this.state === "idle" && (this.clock * 0.42) % 1 < 0.035;
        this.flat(c, [[-7, -13], [13, -5], [10, 2], [2, 4.4], [-6, 0]], INK);
        if (shut) this.line(c, [[-3, -4], [9, -3]], "#ffd34f", 2); else { this.flat(c, [[-4.6, -9], [11, -3], [8.6, 1], [2, 2.6], [-4, -1]], "#ffe25a"); this.flat(c, [[-4.2, -2.4], [9.8, -1], [8.6, 1], [2, 2.6]], "#ff8a1f"); dot(this, c, 4, -2.4, 2.7, INK); dot(this, c, 5, -3.6, 1, "#fff"); }
      }
      this.shape(c, [[-12, -18], [-1, -14.6], [16, -5], [12, -2.6], [-2, -9], [-11, -12]], "#8ea2ff", 2.2);
    });
    // three rakes through the air, and feathers
    if (this.mode === "ink" && !calm() && atk > 0.2 && atk < 0.42) { const e = clamp((atk - 0.2) / 0.05, 0, 1), z = clamp((atk - 0.29) / 0.13, 0, 1);
      [[96, -132, 122, -44], [108, -112, 132, -24], [84, -118, 106, -12]].forEach(([x0, y0, x1, y1], i) => { const a = [lerp(x0, x1, z), lerp(y0, y1, z)], b = [lerp(x0, x1, e), lerp(y0, y1, e)], m = mid(a, b), w = 13 * (1 - z);
        this.flat(c, [a, [m[0] + 14 + w, m[1] - 4, b[0], b[1]], [m[0] + 14 - w, m[1] + 4, a[0], a[1]]], "#ff6a1f"); this.flat(c, [a, [m[0] + 14 + w * 0.5, m[1] - 2, b[0], b[1]], [m[0] + 14 - w * 0.5, m[1] + 2, a[0], a[1]]], i === 1 ? "#ffffff" : "#ffe58a"); }); }
    if (!calm()) { const t0 = atk ? atk - 0.16 : this.state === "hit" || this.state === "defeat" ? this.t : -1, end = this.state === "defeat" ? 9 : 0.42;
      if (t0 > 0 && t0 < end) world(this, c, S, () => { const o = this.offset(r);
        [[-70, -190, 1.2], [60, -200, 2.4], [-20, -90, 0.4], [96, -150, 3.4], [-104, -120, 2.8]].forEach(([x, y, a], i) => {
          const e = Math.min(1, t0 / 0.42), fall = this.state === "defeat" ? clamp((t0 - 0.1 - i * 0.05) / 0.62, 0, 1) : 0, k = this.state === "defeat" ? 1 : Math.min(1, (end - t0) / 0.1);
          if (i < 3 || atk) plume(this, c, o + lerp(x * 0.55, x, easeOut(e)), lerp(lerp(-110 + (y + 110) * 0.6, y, easeOut(e)), -4, fall * fall), lerp(a + e * 2.4, i % 2 ? 0.1 : 3.05, fall), k, i); });
      }); }
  },
  /* the sun it lost */
  weapon(c, x, y, a) { if (this.state === "defeat") this.at(c, x, y, a, () => sun(this, c, 15, 0.4, 0, DUSK)); },
});

/* ===== Otohime: everything about her drifts as if there were water around it ===== */
/* smooth tube through points [x, y, half width]; returns its two sides */
const tube = (f, c, pts, fill, ink) => {
  const L = [], R = [], M = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < (i === n - 2 ? 6 : 5); k++) { const t = k / 5, q = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); M.push([q(0), q(1), lerp(p1[2], p2[2], t)]); }
  }
  M.forEach((m, j) => { const a = M[Math.max(0, j - 1)], b = M[Math.min(M.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * m[2], y = (b[0] - a[0]) / d * m[2]; L.push([m[0] + x, m[1] + y]); R.push([m[0] - x, m[1] - y]); });
  if (fill) f.shape(c, [...L, ...R.slice().reverse()], fill, ink);
  return { L, R, M };
};
const between = (A, B, k) => A.map((a, i) => [lerp(a[0], B[i][0], k), lerp(a[1], B[i][1], k)]);
const band = (f, c, T, k0, k1, col) => f.flat(c, [...between(T.L, T.R, k0), ...between(T.L, T.R, k1).reverse()], col);
/* scarf: wide, narrow, wide …; at every narrow place it turns over and shows its other side */
const scarfOn = (f, c, pts) => {
  const T = tube(f, c, pts, "#d3fff6", 3.4), n = T.M.length;
  for (let i = 0, j = 0; j < n - 1; i++, j += 10) { const cut = (A) => A.slice(j, Math.min(n, j + 11)), U = { L: cut(T.L), R: cut(T.R) }; if (i % 2) band(f, c, U, 0.08, 0.92, "#57c6cb"); else band(f, c, U, 0.06, 0.36, "#8fdedb"); band(f, c, U, 0.76, 0.88, i % 2 ? "#9beee4" : "#ffffff"); }
};
/* smoke: one outline round all the puffs */
const smoke = (f, c, puffs) => { for (const [x, y, k] of puffs) if (k > 0.6) f.ball(c, x, y, k, "#ffffff", 4); for (const [x, y, k] of puffs) if (k > 0.6) dot(f, c, x, y, k, "#c9e4ee"); for (const [x, y, k] of puffs) if (k > 0.6) dot(f, c, x + k * 0.12, y - k * 0.2, k * 0.78, "#ffffff"); };
/* a row of breaking waves from x0 to x1 */
const surf = (f, c, x0, x1, y, h, n, fill, foam, ink) => {
  const w = (x1 - x0) / n, p = [[x0 - 2, y + 2], [x0 - 4, y - h * 0.3]];
  for (let i = 0; i < n; i++) { const x = x0 + i * w, k = h * (i % 2 ? 0.8 : 1); p.push([x + w * 0.4, y - h * 0.2, x + w * 0.62, y - k], [x + w * 1.02, y - k * 1.08, x + w * 1.04, y - k * 0.5], [x + w * 0.92, y - k * 0.78, x + w * 0.8, y - k * 0.52], [x + w * 0.84, y - h * 0.16, x + w, y - h * 0.26]); }
  p.push([x1 + 2, y + 2]); f.shape(c, p, fill, ink);
  for (let i = 0; i < n; i++) { const x = x0 + i * w, k = h * (i % 2 ? 0.8 : 1); f.flat(c, [[x + w * 0.5, y - k * 0.62], [x + w * 0.54, y - k * 0.86, x + w * 0.63, y - k * 0.94], [x + w * 0.98, y - k, x + w * 1.01, y - k * 0.58], [x + w * 0.88, y - k * 0.86, x + w * 0.74, y - k * 0.6], [x + w * 0.62, y - k * 0.7, x + w * 0.5, y - k * 0.62]], foam); }
};
const coral = (f, c, x, y, a, k, col) => f.at(c, x, y, a, () => { c.scale(k, k);
  f.shape(c, [[-3, 2], [-4, -11], [-13, -17], [-11, -22], [-4.4, -18], [-6, -31], [-1, -34], [1.6, -20], [8, -29], [12.6, -26], [4.6, -11], [3.4, 2]], col, 3 / k);
  f.line(c, [[0.6, -1], [0, -17], [-2.4, -29]], tint(col, 0.5), 1.6); });
/* scallop shell, hinge at the top */
const shell = (f, c, k) => { c.save(); c.scale(k, k); f.shape(c, [[-5, -9], [5, -9], [15, -2, 14, 7], [11, 12, 7.6, 10], [4, 15.6, 0, 12.4], [-4, 15.6, -7.6, 10], [-11, 12, -14, 7], [-15, -2, -5, -9]], f.cel(-13, 0, 13, 0, "#ffc7cb", "#fff4ee", 0.4), 3.2); for (const x of [-8, -3, 3, 8]) f.line(c, [[x * 0.3, -7], [x, 8]], "#ef8b9f", 1.7); c.restore(); };
const turtle = (f, c, x, y, dir, k, a, sad) => f.at(c, x, y, a, () => {
  c.scale(dir * k, k); const p = sad ? 0.5 : wave(f, 2.6) * 0.45;
  for (const [u, v, q, l] of [[8, 2, 2 + p, 12], [-9, 2, 2.5 + p * 0.6, 8]]) f.at(c, u, v, q, () => f.shape(c, [[0, -4], [l, -5, l + 4, 1], [l * 0.5, 5, 0, 4]], "#4d9a62", 2.8));
  f.shape(c, [[10, -4], [15, -10, 22, -8], [27, -4, 24, 1], [18, 5, 10, 4]], "#8fd685", 3); dot(f, c, 21, -4, 1.7, INK); f.line(c, [[21, 0], [24, -0.6]], "#2d5f42", 1.4);
  f.shape(c, [[-17, 3], [-14, -13, 1, -14], [13, -12, 15, 3], [0, 7, -17, 3]], "#2f8a78", 3.2);
  f.flat(c, [[-15, 1], [-12, -11, 1, -12], [8, -11, 11, -6], [0, -4, -15, 1]], "#54c49b"); f.line(c, [[-7, -11], [-4, -4], [-9, 2]], "#1d5c58", 1.8); f.line(c, [[4, -12], [4, -4], [8, 2]], "#1d5c58", 1.8); f.line(c, [[-4, -4], [4, -4]], "#1d5c58", 1.8); f.line(c, [[-16, 2], [0, 6, 14, 2]], "#f3dc9a", 2.4);
  f.at(c, 5, 2, 1.25 + p, () => f.shape(c, [[0, -4.4], [13, -6, 18, 2], [8, 6, 0, 4.4]], "#8fd685", 2.8));
});
/* water dragon, head at the end of the stream; e = how far it has come */
const waterDragon = (f, c, x0, y0, x1, y1, e, thin) => {
  const pts = [], n = 7, dx = x1 - x0, dy = y1 - y0;
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x0 + dx * u * e, y0 + dy * u * e + Math.sin(u * 7.4 + 0.4 - f.t * 9) * 17 * Math.sin(u * 3) * e, (4 + 8 * Math.min(1, u * 2.2)) * thin]); }
  for (let i = 1; i < n; i++) f.at(c, pts[i][0], pts[i][1] - pts[i][2] * 0.6, Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]), () => f.shape(c, [[7, 0], [-1, -11 * thin, -13, -13 * thin], [-9, -5, -9, 1]], "#ff8fa3", 2.8));     // fins on its back
  const T = tube(f, c, pts, "#2bb7c4", 3.8); band(f, c, T, 0.02, 0.3, "#d9fff6"); band(f, c, T, 0.72, 0.98, "#1684a0");
  if (f.mode === "ink") for (let j = 5; j < T.M.length - 3; j += 3) { const p = T.M[j]; f.line(c, [[p[0] - 3.6, p[1] - 2.6], [p[0] + 3, p[1], p[0] - 3.6, p[1] + 3]], "#b9fff2", 1.8); }
  const q = pts[n], o = pts[n - 1], a = clamp(Math.atan2(q[1] - o[1], q[0] - o[0]), -0.5, 0.5);
  f.at(c, q[0], q[1], a * 0.6, () => { const k = 1.12 * lerp(0.4, 1, e) * thin; c.scale(k, k);
    for (const [u, v, w] of [[-8, -8, 3.5], [-12, 2, 3.1], [-7, 10, 2.7]]) f.at(c, u, v, w, () => f.shape(c, [[-3, -6], [12, -7, 23, 2], [12, 2, 9, 5], [2, 7, -3, 6]], "#d9fff6", 3));       // mane of foam
    for (const v of [-0.1, 0.32]) f.at(c, -1, -11, v, () => f.shape(c, [[4, 2], [-8, -4, -20, -17], [-19, -5, -5, 6]], "#ffd277", 3));
    f.at(c, 0, 5, 0.42, () => { f.shape(c, [[-6, -3], [22, -3], [29, -5], [27, 3], [18, 7, 2, 7], [-8, 5]], "#1f9fb4", 3.2); f.flat(c, [[4, -2], [21, -2], [19, 1], [5, 2]], "#d8304e"); f.flat(c, [[18, -2], [21, -8], [23, -2]], "#fff"); f.flat(c, [[10, -2], [12, -6], [14, -2]], "#fff"); });
    f.shape(c, [[-13, 7], [-14, -9], [-3, -15], [8, -14, 13, -9], [24, -13, 31, -7], [34, -1, 29, 1], [27, 7], [24, 1], [17, 2], [15, 7], [12, 2], [2, 4], [-4, 10]], "#35cdd0", 3.4);
    f.flat(c, [[-11, -8], [-3, -13], [8, -12, 13, -7], [24, -11, 30, -5], [14, -4, 4, -6], [-12, -2]], "#a5f7ea");
    f.flat(c, [[1, -8], [12, -5], [8, -0.6], [2, -2]], "#ffe25a"); f.line(c, [[-1, -10], [13, -4.6]], INK, 2.6); dot(f, c, 7.6, -4, 1.6, INK); dot(f, c, 27, -6.6, 1.5, INK);
    f.line(c, [[27, -2], [40, -8, 46, -20 + wave(f, 9) * 3]], "#ffd277", 2.6); f.line(c, [[25, 1], [38, 6, 47, 2]], "#ffd277", 2.6);
  });
};

/* the lid with its bow, resting on the box / carried in her hand */
const lidShape = (f, c) => {
  f.shape(c, [[-19, -19], [-19, -25], [-14, -30], [14, -30], [19, -25], [19, -19]], f.cel(0, -30, 0, -19, "#5b2f66", "#2c1840", 0.5), 3.6);
  f.line(c, [[-17.5, -21.5], [17.5, -21.5]], f.palette.trim, 2.2);
  for (const s of [-1, 1]) f.shape(c, [[-6, -30], [-6 + s * 5, -39, -6 + s * 11, -35], [-6 + s * 11, -29, -6, -29]], "#ff5a72", 2.6);
};
const lidOf = (f, c) => f.at(c, 0, 0, 0, () => { c.translate(0, 27); lidShape(f, c); });
/* wide sleeve over a finished arm whose open end is a fin; hang = how deep it falls at the wrist */
const finSleeve = (f, c, S, arm, w, hang, col, shade, fin, ray) => {
  const { sh, el, h } = arm, lie = lying(S.r), g = [Math.sin(S.r.tilt), Math.cos(S.r.tilt)], L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L], q = hang * (1 - lie * 0.45);
  let n = [u[1], -u[0]]; if (n[0] * g[0] + n[1] * g[1] > 0) n = [-n[0], -n[1]];                    // away from the ground
  const e = [h[0] - u[0] * 7, h[1] - u[1] * 7], a = [e[0] + n[0] * w * 0.6, e[1] + n[1] * w * 0.6], back = g[1] * (4 + wave(f, 0.95, hang) * 2.5), b = [e[0] + g[0] * q - back, e[1] + g[1] * q], m = [el[0] + g[0] * q * 0.95 - back * 2.2, el[1] + g[1] * q * 0.95];
  const at = (k, d) => [lerp(a[0], b[0], k) + (u[0] * 0.8 + 0.2 * g[1]) * d, lerp(a[1], b[1], k) + (u[1] * 0.8) * d + g[1] * k * d * 0.35], rim = [a];
  for (let i = 0; i < 3; i++) rim.push([...at((i + 0.1) / 3, 7 + i * 2), ...at((i + 0.62) / 3, 11 + i * 2.4)], at((i + 1) / 3, i === 2 ? 5 : 3));
  f.shape(c, [...rim, [b[0] - 4 * g[1], b[1] - 4 * g[0]], [e[0] - 6 * u[0], e[1] - 6 * u[1]]], fin, 3);
  for (let i = 0; i < 3; i++) { f.line(c, [at((i + 0.4) / 3, 0), at((i + 0.56) / 3, 8 + i * 2)], ray, 1.8); f.line(c, [at((i + 0.75) / 3, 0), at((i + 0.8) / 3, 4.5 + i)], ray, 1.6); }
  f.shape(c, [[sh[0] + n[0] * w, sh[1] + n[1] * w], [el[0] + n[0] * w * 1.1, el[1] + n[1] * w * 1.1, a[0], a[1]], b, [(b[0] + m[0]) / 2 + g[0] * 5, (b[1] + m[1]) / 2 + g[1] * 5, m[0], m[1]], [el[0] + g[0] * q * 0.3 - w * g[1], el[1] + g[1] * q * 0.3, sh[0] - n[0] * w, sh[1] - n[1] * w]], col);
  f.flat(c, [[lerp(el[0], e[0], 0.5), lerp(el[1], e[1], 0.5)], [b[0] - 1.5 * g[1], b[1] - 2 * g[1]], [(b[0] + m[0]) / 2 + g[0] * 3, (b[1] + m[1]) / 2 + g[1] * 3, m[0] + 1.5 * g[1], m[1]], [el[0] - w * 0.4 * g[1], el[1]]], shade);
  f.line(c, [[a[0] - u[0] * 3, a[1] - u[1] * 3], [b[0] - u[0] * 3, b[1] - u[1] * 3]], "#fff6ef", 4.4);
};
const princess = (f, c, S, now, slow, go) => f.at(c, S.head[0] + 3, S.head[1], S.r.torso * 0.35 + S.r.head, () => {
  const P = f.palette, hair = P.helm, gleam = "#4a6aa6", gold = P.trim, red = "#ff5f78";
  c.scale(1.12, 1.12);
  const cool = f.state === "attack" || f.state === "win" || (f.state === "idle" && !calm() && (f.clock * 0.13) % 1 > 0.78), blink = f.state === "idle" && !calm() && (f.clock * 0.31) % 1 < 0.035;
  // two loops of hair, the fashion of the palace
  const loop = (pts) => { const T = tube(f, c, pts, hair, 3.4); band(f, c, T, 0.24, 0.46, gleam); }, s = slow(3, 1.2);
  loop([[-9, -16, 5], [-23, -26, 5], [-25 + s, -42, 5], [-13 + s, -51, 5], [-3 + s * 0.5, -38, 4.6], [-2, -18, 4.6]]);
  loop([[15, -14, 4.6], [26, -24, 4.6], [29 + s, -39, 4.6], [19 + s, -49, 4.6], [9 + s * 0.5, -37, 4.4], [7, -18, 4.4]]);
  coral(f, c, -15, -10, lerp(-1.12, -0.25, lying(S.r)), 0.98, red); coral(f, c, 15, -12, 1.02, 0.86, red);
  f.shape(c, [[-6, 19], [-20, 16, -20, -5], [-17, -24, 3, -23], [19, -21, 16.5, -4], [14, 8, 6, 17]], f.cel(-20, 0, 14, 0, "#12142e", hair, 0.4));
  f.shape(c, [[-7, -9], [3, -16, 13, -10], [16.5, -3], [15.5, 5], [12, 13, 7, 15], [-1, 13.5, -6, 6]], f.cel(-7, 0, 16, 0, "#e3b3b8", P.skin, 0.3), 3.2);
  f.flat(c, [[-4, 4.5], [0, 2.6, 3.5, 5], [0, 7.5, -4, 4.5]], "#ffb0b6"); f.flat(c, [[12.5, 5], [14, 3.2, 15.6, 4.5], [14, 7, 12.5, 5]], "#ffb0b6");
  f.line(c, cool ? [[-3, -8.5], [1.5, -9.5, 6, -7]] : [[-3, -8.4], [1, -12, 5, -11.2]], "#4a4f7c", 1.8); f.line(c, cool ? [[11, -7], [13, -9, 15.5, -8.5]] : [[12, -11], [14, -11.4, 16, -8.6]], "#4a4f7c", 1.7);
  if ((f.state === "defeat" && f.t > 0.4) || blink || f.state === "hit") { const d = f.state === "hit" ? -3 : 3; f.line(c, [[-3.5, -1], [2, -1 + d, 6.5, -0.5]], INK, 2.4); f.line(c, [[10.6, -0.5], [13, -0.5 + d, 15.8, -1.5]], INK, 2.2); } else {
    f.flat(c, [[-3.6, -2], [2, cool ? -4 : -9, 7, cool ? -1 : -2.4], [5, 3.6, 1, 3.2], [-2, 2.6, -3.6, -2]], "#ffffff"); f.flat(c, [[10.4, -1.6], [13, cool ? -4 : -6.6, 16, -2.6], [15.6, 2, 13, 2.8], [11, 2.4, 10.4, -1.6]], "#ffffff");
    const y = cool ? 0.2 : -1; dot(f, c, 3, y, cool ? 2.6 : 3.3, "#0f8f9a"); dot(f, c, 13.4, y, cool ? 2 : 2.5, "#0f8f9a"); dot(f, c, 3.3, y, 1.6, INK); dot(f, c, 13.6, y, 1.3, INK); if (!cool) { dot(f, c, 4.3, -2.5, 1.1, "#fff"); dot(f, c, 14.3, -2.3, 0.9, "#fff"); }
    if (cool) { f.line(c, [[-5.5, -3.5], [1.5, -3, 7.5, -1]], INK, 2.5); f.line(c, [[10, -1], [13, -3, 17, -3.6]], INK, 2.2); } else { f.line(c, [[-6, -2.2], [-2, -7.4, 2, -6.4], [5.4, -6, 7, -3]], INK, 2.3); f.line(c, [[10.4, -3], [11.4, -5.8, 13.4, -5.6], [15.6, -5.4, 17.4, -2]], INK, 2.1); }
  }
  f.line(c, [[9.2, 2.6], [10.6, 5.4], [8.6, 5.9]], "#d99a98", 1.5);
  if (f.state === "hit") f.ball(c, 8.5, 10.3, 2, "#a3203c", 1.4); else if (cool) f.line(c, [[4.5, 9.2], [9, 11.4, 13.4, 7.4]], "#d22c4c", 2.4); else if (f.state === "defeat") f.line(c, [[5, 10.5], [8.5, 9, 12, 10]], "#d22c4c", 2.2); else { f.flat(c, [[3.6, 8], [8.6, 9.6, 13.4, 7.4], [12, 13, 8.4, 13], [5, 12.8, 3.6, 8]], "#c4274a"); f.flat(c, [[5.2, 8.7], [8.6, 9.8, 12.3, 8.2], [11.5, 10.2, 8.5, 10.5], [6.2, 10.6, 5.2, 8.7]], "#fff"); }
  for (const [x, y] of [[7.6, -11.2], [6.2, -9.2], [9, -9.2]]) dot(f, c, x, y, 1.2, red);
  // parted fringe, a lock before the ear
  f.shape(c, [[8, -15.5], [15.5, -14, 17.6, 1], [20, -13, 12, -20], [-4, -25, -12, -10], [-13, 6, -11, 14], [-14 + slow(5, 1.5), 24, -9 + slow(5, 2.5), 33], [-4, 26, -3.5, 15], [-6, 4, -3.5, -5], [1, -12, 8, -15.5]], f.cel(-12, 0, 12, 0, "#12142e", hair, 0.36), 3);
  f.line(c, [[-13, -11], [-6, -20, 4, -19]], gleam, 2.4); f.line(c, [[-8, 1], [-10, 13, -8, 24]], gleam, 1.8);
  // crown of the dragon palace, a pearl in its middle, strings of pearls
  f.shape(c, [[-13, -15], [-15, -24], [-7, -21], [-3, -31], [3, -24], [9, -38], [14, -24], [20, -27], [18, -15], [4, -23, -13, -15]], f.cel(0, -37, 0, -15, "#fff0b8", gold, 0.55), 3.3);
  f.ball(c, 9, -23.5, 5.2, "#fff4f2", 2.8); dot(f, c, 8, -22, 2.6, "#f3c8d6"); dot(f, c, 10.6, -25.4, 1.5, "#ffffff"); dot(f, c, -5, -22.5, 2, "#1f98a4");
  for (const [x, y, n] of [[-15.5, -12, 5], [-11, -15, 3]]) for (let k = 1; k <= n; k++) { const X = x - 1 + slow(4, 2) * k / n, Y = y + k * 5.6; dot(f, c, X, Y, 3, INK); dot(f, c, X, Y, 2.2, k === n ? red : "#fff4f2"); }
});

defineFoe({
  id: "otohime", level: "n1", temper: "steady", name: "乙姫", sub: "OTOHIME · THE SEA PRINCESS", call: "HER", size: 1.14,
  intro: "Three days as her guest, and three hundred years had gone by. Her parting gift is a jewel box. Do not open it before you know your kanji.",
  colors: { foe: "#ff8fa3", deep: "#a83a5e", glow: "#fff1ee", slab: "#14606e", under: "#0b1c30", name: "#ffe7ea" },
  palette: { robe: "#ff8fa3", trim: "#ffd277", skin: "#fdeee4", helm: "#1f2348", crest: "#4fd6cc", cloth: "#8cf0e2" },
  crest: [
    { fill: "none", stroke: "#8cf0e2", "stroke-width": "7", d: "M4 58Q-14 0 50-14 114 0 96 58" },
    { fill: "#ff5f78", stroke: "#140d1c", "stroke-width": "2.2", d: "M22 28 14 10 0 8 2 2 13 4 8-10 15-12 20 2 28-6 32-2 25 10 32 26ZM78 28 86 10 100 8 98 2 87 4 92-10 85-12 80 2 72-6 68-2 75 10 68 26Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "13", d: "M46 18Q18 10 26-8 36-20 45-6L48 14M54 18Q82 10 74-8 64-20 55-6L52 14" },
    { fill: "none", stroke: "#2b3263", "stroke-width": "8.5", d: "M46 18Q18 10 26-8 36-20 45-6L48 14M54 18Q82 10 74-8 64-20 55-6L52 14" },
    { fill: "#1f2348", stroke: "#140d1c", "stroke-width": "2", d: "M50 12Q84 14 82 48L90 100H10L18 48Q16 14 50 12Z" },
    { fill: "#fdeee4", d: "M50 24Q73 26 74 46 72 68 50 86 28 68 26 46 27 26 50 24Z" },
    { fill: "#f0b7bd", d: "M50 24Q73 26 74 46 72 68 50 86Z", opacity: ".6" },
    { fill: "#1f2348", d: "M50 18Q26 22 26 56 16 44 24 28 34 14 50 16 66 14 76 28 84 44 74 56 74 22 50 18Z" },
    { fill: "#fff", d: "M29 50Q38 41 47 51 38 60 29 50ZM71 50Q62 41 53 51 62 60 71 50Z" },
    { fill: "#0f8f9a", d: "M39 45.5A5 5 0 1 0 39 55.5 5 5 0 1 0 39 45.5ZM61 45.5A5 5 0 1 0 61 55.5 5 5 0 1 0 61 45.5Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "3.4", d: "M27 50Q38 39 48 50M73 50Q62 39 52 50" },
    { fill: "#ff8fa3", d: "M28 60H38V64H28ZM62 60H72V64H62Z" },
    { fill: "#d22c4c", d: "M40 68Q50 73 60 68 57 79 50 79 43 79 40 68Z" },
    { fill: "#ffd277", stroke: "#140d1c", "stroke-width": "2.2", d: "M30 26 34 14 42 19 50 4 58 19 66 14 70 26Q50 18 30 26Z" },
    { fill: "#fff6f0", stroke: "#140d1c", "stroke-width": "1.8", d: "M50 11A6 6 0 1 0 50 23 6 6 0 1 0 50 11Z" },
  ],
  build: { leg: [35, 35], arm: [26, 27], spine: 46, neck: 14, chains: [], gap: 176, size: 1, hop: 16, drop: [84, -1, 0] },
  poses: {
    idle:   more(pose(-6, -66, 0.03, 0.04, 40, -80, 0.02, 24, 0, -34, 0, 36, -109), { lid: 0 }),
    coil:   more(pose(-20, -62, -0.2, 0.16, 12, -88, -0.1, 24, 0, -48, 0, 6, -117), { lid: 0 }),
    dash:   more(pose(6, -66, 0.26, -0.1, 34, -88, -0.1, 34, -8, -50, -8, 28, -116), { lid: 0.1 }),
    strike: more(pose(8, -60, 0.3, -0.14, 56, -82, 0.24, 42, 0, -56, 0, -42, -128), { lid: 1 }),
    follow: more(pose(8, -58, 0.34, -0.16, 57, -78, 0.28, 42, 0, -56, 0, -44, -122), { lid: 1 }),
    hit:    more(pose(-16, -64, -0.4, -0.24, 22, -94, -0.5, 26, -3, -42, 0, -44, -122), { lid: 0.25 }),
    win:    more(pose(-6, -68, -0.05, -0.04, 38, -88, 0, 22, 0, -36, 0, -46, -130), { lid: 0.4 }),
    fall:   more(pose(10, -62, 0, -0.1, 24, -78, 0, 34, -2, 14, 2, 32, -112), { lid: 0.12 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, now = calm() ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0, lie = lying(r), robe = P.robe, rose = "#d95f83", gold = P.trim, aqua = P.crest, teal = "#1f98a4", pearl = "#fff6ef", mauve = "#d9bfd6", hair = P.helm;
    const go = atk ? clamp(Math.min((atk - 0.08) / 0.12, (0.7 - atk) / 0.2), 0, 1) : 0, slow = (k, a) => (calm() ? 0 : Math.sin(now * 0.95 + k) * a);
    this.lid = r.lid;
    /* scarf, hair and tail do not turn with her when she falls: points for standing and for lying, in the upright frame */
    const upright = (draw) => this.at(c, 0, 0, -r.tilt, draw), floor = -r.lift, C = Math.cos(r.tilt), Z = Math.sin(r.tilt), up = (p) => [p[0] * C - p[1] * Z, p[0] * Z + p[1] * C];
    const drape = (list) => list.map(([p, q, w], i) => { const u = up(p); return [lerp(u[0], q[0], lie) + slow(i * 0.9, 3) * (1 - lie), lerp(u[1], q[1] + floor, lie) + slow(i * 1.1 + 2, 3.4) * (1 - lie), w]; });
    // the turtle swims round her, behind and before
    const ang = now * 0.5 + 3.6, swim = [-4 + Math.cos(ang) * 84, -84 + Math.sin(ang) * 40 + slow(1, 3)], front = Math.sin(ang) > 0 || lie > 0.1;
    const pet = () => upright(() => turtle(this, c, lerp(swim[0], 38, lie), lerp(swim[1], -13 + floor, lie), Math.sin(ang) > 0 ? -1 : 1, 0.94, (Math.cos(ang) * (Math.sin(ang) > 0 ? 0.25 : 0.25)) * (1 - lie), lie > 0.5));
    if (!front) pet();
    // tail of a dragon's daughter
    upright(() => {
      const b = r.bx, w = slow(0, 5), T = tube(this, c, drape([[[b + 16, -16], [10, -13], 15], [[b - 12, -13], [30, -11], 13.5], [[b - 36, -15], [52, -11], 11.5], [[b - 53, -34], [74, -12], 9], [[b - 50 + w * 0.5, -58], [92, -17], 6.5], [[b - 58 + w, -76], [106, -26], 4.5]]), aqua);
      band(this, c, T, 0, 0.36, "#ffe3d2"); band(this, c, T, 0.76, 1, teal);
      if (this.mode === "ink") for (let j = 6; j < T.M.length - 4; j += 3) for (const k of [0.5, 0.72]) { const p = [lerp(T.L[j][0], T.R[j][0], k), lerp(T.L[j][1], T.R[j][1], k)]; this.line(c, [[p[0] - 3, p[1] - 2.6], [p[0], p[1] + 4, p[0] + 3, p[1] - 2.6]], teal, 1.8); }
      this.line(c, T.L, INK, 3); this.line(c, T.R, INK, 3);
      const e = T.M[T.M.length - 1], q = T.M[T.M.length - 4], a = Math.atan2(e[1] - q[1], e[0] - q[0]);
      this.at(c, e[0], e[1], a, () => {
        for (const s of [1, -1]) { this.shape(c, [[-6, 0], [4, -12 * s, 26, -27 * s], [27, -18 * s], [36, -15 * s], [30, -8 * s], [33, -2 * s], [16, 0], [-4, 3 * s]], s > 0 ? robe : rose); for (const [x, y] of [[23, -20], [28, -12], [26, -4]]) this.line(c, [[4, -2 * s], [x, y * s]], s > 0 ? "#ffd3d6" : robe, 1.8); }
        this.ball(c, -1, 0, 4.4, gold, 2.8);
      });
    });
    // the long scarf, a halo that never quite settles
    const nk = spine(0, B.spine), lag = -go * 20 - r.torso * 20;
    upright(() => scarfOn(this, c, drape([[[r.hx + 22, r.hy - 12], [-40, -10], 2], [[nk[0] + 48, nk[1] + 4], [-66, -44], 7], [[nk[0] + 50 + lag * 0.4, nk[1] - 42], [-100, -54], 2.4], [[nk[0] + 6 + lag, nk[1] - 75], [-140, -34], 7.6], [[nk[0] - 44 + lag, nk[1] - 58], [-166, -8], 2.4], [[nk[0] - 60 + lag * 0.7, nk[1] - 10], [-184, -6], 7.6], [[nk[0] - 24, nk[1] + 26], [-196, -6], 2.4]])));
    // hair drifting down her back
    upright(() => { const h = S.head, H = drape([[[h[0] - 6, h[1] - 4], [-122, -26], 13], [[h[0] - 17, h[1] + 22], [-140, -12], 12.5], [[h[0] - 25 - go * 8, h[1] + 48], [-158, -8], 10.5], [[h[0] - 27 - go * 18, h[1] + 72], [-176, -6], 7.5], [[h[0] - 42 - go * 24, h[1] + 90], [-192, -5], 1.5]]); const T = tube(this, c, H, hair); band(this, c, T, 0.2, 0.36, "#3d5f93"); });
    // far arm
    const far = this.arm(c, S, -8, [r.ox, r.oy], 8, 4.6, rose, P.skin, r.ox < -8 ? -1 : 1);
    finSleeve(this, c, S, far, 9, 30, rose, "#b34a74", teal, aqua);
    // the sea she stands on: it swells when she rises and runs out when she falls
    const sea = (x0, x1, h, n, fill, foam) => upright(() => surf(this, c, lerp(r.bx + x0, -34, lie), lerp(r.fx + x1, 60, lie), floor + 2, lerp(h - r.lift * 0.9, h * 0.6, lie), n, fill, foam, 3.6)), tide = slow(1, 2.4);
    sea(-36 + tide, 22 + tide, 29, 4, teal, "#dffcf5");
    // gown: coral, then scales
    this.at(c, r.hx, r.hy, 0, () => {
      const f = r.fx - r.hx + 18, b = r.bx - r.hx - 24, y = -r.hy, s = Math.sin(r.torso), k = Math.cos(r.torso), top = (x, u) => [x * k + s * u, x * s - k * u];
      const low = (u, d) => { const X = lerp(b, f, u) + (0.5 - u) * d * 0.45, Y = y - d + Math.sin(u * 3.14) * 1.5; return [X, C > 0.25 ? Math.min(Y, (-1 - r.lift - (X + r.hx) * Z) / C - r.hy - d * 0.5) : Y]; };      // never below the ground while she falls
      this.shape(c, [top(-13, 27), [b * 0.3, y * 0.28, ...low(0, 9)], [(b + f) / 2, y - 2, ...low(1, 9)], [f * 0.72, y * 0.25, ...top(13, 27)]], this.cel(-34, 0, 32, 0, rose, robe, 0.44));
      this.line(c, [[-8, -4], [b * 0.42, y * 0.4, ...low(0.2, 30)]], "#b8466f", 2); this.line(c, [[-2, 0], [b * 0.1, y * 0.5, ...low(0.42, 30)]], "#b8466f", 1.8); this.line(c, [[12, -8], [f * 0.6, y * 0.35, ...low(0.9, 30)]], "#ffc6cc", 2.2);
      if (this.mode === "ink") [[27, "#ffd277", 8], [22, "#86ebdc", 8], [15.5, aqua, 8]].forEach(([d, col, n], i) => { const p = [low(0.012, 9), low(0.02, d)]; for (let q = 0; q < n; q++) { const u0 = 0.02 + 0.96 * q / n, u1 = 0.02 + 0.96 * (q + 1) / n, t = low((u0 + u1) / 2, d + 7.5), e = low(u1, d); p.push([t[0], t[1], e[0], e[1]]); } p.push(low(0.988, 9)); this.flat(c, p, col); if (i) this.line(c, p.slice(1, -1), teal, 1.7); });
      // white panel with a golden wave
      const m = (u, v) => [lerp(top(5, 20)[0], lerp(b, f, 0.66), u) + v * (6 + u * 6), lerp(top(5, 20)[1], y - 30, u)];
      this.shape(c, [m(0, -1), [...m(0.5, -1.25), ...m(1, -1)], m(1.16, 0), m(1, 1), [...m(0.5, 1.1), ...m(0, 1)]], pearl, 2.8); this.flat(c, [m(0.02, -0.7), [...m(0.5, -1), ...m(0.98, -0.8)], m(1.1, 0), [...m(0.5, -0.5), ...m(0.02, -0.1)]], mauve);
      for (const u of [0.42, 0.68, 0.93]) { const p = m(u, 0.1); this.line(c, [[p[0] - 7, p[1] + 2], [p[0] - 3, p[1] - 6, p[0] + 2, p[1] - 2], [p[0] + 3, p[1] + 2, p[0], p[1] + 1]], "#e0a13a", 2.2); this.line(c, [[p[0] + 1, p[1] + 3], [p[0] + 5, p[1] - 3, p[0] + 8, p[1] + 1]], "#e0a13a", 2); }
      this.shape(c, [low(-0.01, 9), low(1.01, 9), low(1.01, 1), [...low(0.5, -2), ...low(-0.01, 0)]], pearl, 3.4);
    });
    sea(-28 - tide, 34 - tide, 19, 4, aqua, "#ffffff");
    // fins over the hips, bodice, high sash
    this.at(c, r.hx, r.hy, r.torso, () => {
      for (const [x, a, l] of [[-10, 0.62, 33], [-4, 0.28, 30], [12, -0.5, 27]]) this.at(c, x, -20, a + slow(x, 0.05) + r.torso * 0.5, () => { this.shape(c, [[-5, 0], [-11, l * 0.6, -10, l - 4], [-5, l - 5], [-2, l + 4], [2, l - 4], [8, l], [10, l * 0.5, 5, 0]], this.cel(-8, 0, 8, 0, teal, aqua, 0.42), 3); for (const q of [-5, 0, 4]) this.line(c, [[q * 0.4, 4], [q, l - 8]], "#c8fff4", 1.6); });
      this.shape(c, [[-13, -20], [-17, -30, -16, -42], [0, -50, 14, -42], [20, -31, 14, -20]], this.cel(-16, 0, 18, 0, mauve, pearl, 0.42));
      this.flat(c, [[1, -48], [13, -43], [9, -31]], P.skin);
      this.line(c, [[0, -49], [6, -34], [10, -26]], robe, 5); this.line(c, [[14, -43], [10, -32], [-4, -23]], robe, 5); this.line(c, [[15.5, -40], [11, -29], [0, -22]], gold, 1.8);
      this.shape(c, [[-14.5, -28], [15.5, -28], [15, -16], [-14, -16]], this.cel(-14, 0, 16, 0, "#c98a2e", gold, 0.42), 3.4); this.line(c, [[-13, -22], [14, -22]], teal, 3.4);
      for (const [q, l] of [[0.26, 44], [-0.08, 52]]) this.at(c, 9, -20, q - r.tilt * lie * 0.4 - r.torso * 0.7 + slow(l, 0.07), () => { this.shape(c, [[-2.6, 0], [2.6, 0], [5, l * 0.5, 3.4, l], [0, l - 5], [-4, l - 1], [-1, l * 0.5, -2.6, 0]], q > 0 ? "#e2415f" : "#ff6b80", 2.6); });
      for (const s of [-1, 1]) this.shape(c, [[9, -22], [9 + s * 7, -31, 9 + s * 13, -25], [9 + s * 12, -16, 9, -20]], "#ff6b80", 2.6); this.ball(c, 9, -21.5, 4.6, pearl, 2.6); dot(this, c, 10, -23, 1.5, "#ffffff"); dot(this, c, 8, -20, 1.8, "#e8c6d8");
    });
    this.at(c, far.sh[0], far.sh[1] + 3, r.torso + 0.4, () => shell(this, c, 0.7));
    princess(this, c, S, now, slow, go);
    // the jewel box between her hands
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    if (this.holds() && r.lid > 0.55) this.at(c, far.h[0] - 6, far.h[1] - 3, -0.75, () => lidOf(this, c));
    this.handOn(c, far.h, "#f6d6cd", 4.8);
    const near = this.arm(c, S, 7, [r.wx - 3, r.wy + 2], 9, 4.8, robe, P.skin);
    finSleeve(this, c, S, near, 10, 38, robe, rose, aqua, "#dffcf5");
    this.handOn(c, near.h, P.skin, 5.2);
    // loose end of the scarf, over the crook of her arm
    if (lie < 0.4) upright(() => { const e = up(near.el), s = up(near.sh); scarfOn(this, c, [[s[0] - 2, s[1] + 4, 5], [e[0] + 1, e[1] - 1, 6.5], [e[0] - 22 - go * 6, e[1] + 24 + slow(1, 2), 2.4], [e[0] - 48 - go * 14, e[1] + 14 + slow(2, 4), 7], [e[0] - 76 - go * 22, e[1] + 20 + slow(3, 5), 2.4], [e[0] - 100 - go * 26 + slow(1, 3), e[1] + 2 + slow(4, 6), 5], [e[0] - 116 - go * 28 + slow(1, 4), e[1] - 12 + slow(5, 7), 0.8]]); });
    this.at(c, near.sh[0] - 3, near.sh[1] + 6, r.torso + 0.16, () => shell(this, c, 0.84));
    if (front) pet();
    // bubbles
    if (!lie) for (const [x, k, v, b] of [[62, 0, 0.17, 5], [-66, 0.36, 0.13, 6.5], [74, 0.6, 0.14, 3.6], [-34, 0.8, 0.16, 4]]) { const e = (now * v + k) % 1, g = b * Math.min(1, e * 6, (1 - e) * 8); if (g > 0.8) { const X = x + Math.sin(e * 9 + k * 7) * 5, Y = -14 - e * 165; this.ball(c, X, Y, g, "#a9efe8", 2.6); dot(this, c, X + g * 0.12, Y + g * 0.12, g * 0.62, "#6fd6d8"); dot(this, c, X + g * 0.3, Y - g * 0.35, g * 0.3, "#ffffff"); } }
    // the box is open: three hundred years of smoke, and something that lived in it
    const x0 = r.wx + 10, y0 = r.wy - 24;
    if (atk > 0.17 && atk < 0.6) {
      const e = calm() ? 1 : easeOut(clamp((atk - 0.16) / 0.07, 0, 1)), thin = clamp((0.58 - atk) / 0.13, 0, 1), k = clamp((atk - 0.16) / 0.1, 0, 1), old = clamp((atk - 0.3) / 0.28, 0, 1), end = B.gap - 26;
      const puffs = (list) => smoke(this, c, list.map(([u, v, q]) => [lerp(x0, end + 10, u * e), lerp(y0, -80, u) + v * (0.5 + 0.7 * k) - old * 14, q * k * (1 - old * 0.9)]));
      puffs([[0.2, -13, 9], [0.42, 15, 10], [0.62, -19, 11], [0.86, 19, 12], [1.02, -20, 11], [1.2, 8, 10]]);
      if (thin > 0.05) waterDragon(this, c, x0, y0, end, -82, e, thin);
      puffs([[0, 0, 8], [0.08, -8, 9], [0.1, 7, 8], [0.26, 10, 7]]);
    } else if (this.state === "win") smoke(this, c, [0, 1, 2].map((i) => { const e = (now * 0.35 + i / 3) % 1; return [r.wx + 20 + Math.sin(e * 6) * 7, r.wy - 26 - e * 46, 8 * Math.sin(e * 3.1)]; }));
  },
  /* the tamatebako; x, y is the palm below it */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      const g = this.palette.trim, open = this.lid || 0, wide = open > 0.55;
      if (open > 0.05) this.shape(c, [[-15, -22], [15, -22], [15, -18], [-15, -18]], "#ffffff", 3);
      this.shape(c, [[-17, -20], [17, -20], [15, -3], [-15, -3]], this.cel(-16, 0, 17, 0, "#1c1130", "#432350", 0.42), 3.8);
      this.line(c, [[-15, -5.5], [15, -5.5]], g, 2.2); this.line(c, [[-16, -17], [16, -17]], g, 1.8);
      for (let k = 0; k < 5; k++) dot(this, c, 8 + Math.cos(k * 1.257 - 0.3) * 3, -11 + Math.sin(k * 1.257 - 0.3) * 3, 2, "#ffb3bd"); dot(this, c, 8, -11, 1.5, g);
      if (!wide) { this.at(c, -17, -20, -open * 0.9, () => { c.translate(17, 20); lidShape(this, c); this.line(c, [[-6, -28], [-6, -19]], "#e2304e", 3.4); }); this.line(c, [[-6, -20], [-5.5, -4]], "#e2304e", 3.4); }
      const w = wave(this, 1.5) * 2; this.line(c, [[-6, wide ? -18 : -8], [-12, 2, -10 + w, 11]], INK, 5.4); this.line(c, [[-6, wide ? -18 : -8], [-12, 2, -10 + w, 11]], "#e2304e", 2.8);
      this.shape(c, [[-12 + w, 10], [-7 + w, 10], [-5.5 + w, 19], [-9.5 + w, 21], [-13.5 + w, 19]], "#ff5a72", 2.6);
    });
    if (this.state === "defeat" && this.t > 0.7) { const now = calm() ? 0.5 : this.clock; smoke(this, c, [0, 1].map((i) => { const e = (now * 0.3 + i / 2) % 1; return [x + 17 + Math.sin(e * 5) * 5, y - 26 - e * 30, 5 * Math.sin(e * 3.1)]; })); }
  },
});
}
