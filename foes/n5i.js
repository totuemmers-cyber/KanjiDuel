/* ============================================================
   Kanji Duel — more N5 enemies on the mountain pass: Saru the hot-spring monkey, Haniwa the clay soldier
   ============================================================ */
"use strict";
{
/* poses may carry more numbers than the usual ones; they are blended the same way */
const more = (extra, ...n) => ({ ...pose(...n), ...extra });
const lerp = (a, b, e) => a + (b - a) * e;
const toward = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const ramp = (u, a, b) => { const e = clamp((u - a) / (b - a), 0, 1); return e * e * (3 - 2 * e); };
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const oval = (f, c, x, y, w, h, fill, ink) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); if (ink) f.shape(c, null, fill, ink); else f.flat(c, null, fill); };
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
/* a coloured line with an ink edge that also shows in the outline */
const wire = (f, c, pts, col, w, ink = 4.4) => { f.path(c, pts, true); c.strokeStyle = f.mode === "ink" ? INK : f.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = w + ink; c.stroke(); f.line(c, pts, col, w); };
/* eyelids: 0 open, 1 shut, once every few seconds */
const blink = (f, every, slow) => { if (calm()) return 0; const t = f.clock % every; return t < slow ? Math.sin(t / slow * Math.PI) : 0; };
/* the frame of the spot where the blow lands, even while the body springs back */
const landed = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(f.offset({ ...S.r, dash: 1, px: 0 }) - f.offset(S.r), -S.r.lift); draw(); c.restore(); };

/* ===== Saru: a macaque fresh out of the hot spring, with the bath bucket ===== */
const drop = (f, c, x, y, a, s) => f.at(c, x, y, a, () => { f.shape(c, [[s * 1.9, 0], [0, -s * 1.1, -s * 0.8, -s * 0.7], [-s * 1.7, 0, -s * 0.8, s * 0.7], [0, s * 1.1, s * 1.9, 0]], "#aee4f2", 2.8); f.line(c, [[-s * 0.7, -s * 0.2], [s * 0.3, -s * 0.2]], "#ffffff", s * 0.45); });
/* limb with a jagged underside; k = which side the tufts hang on */
const furry = (f, c, a, b, w0, w1, col, shade, k = 1) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.scale(1, k); c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.45, -w0 * 1.12, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2);
    for (const [x, y] of [[0.74, 0.86], [0.86, 1.42], [0.46, 0.96], [0.56, 1.54], [0.18, 1], [0.26, 1.5]]) c.lineTo(L * x, lerp(w0, w1, x) * y);
    c.closePath(); f.shape(c, null, f.cel(0, -10, 0, 10, col, shade, 0.62));
  });
};
/* the bucket: gripped by its one long stave, the mouth towards the hand; full = water in it */
const bucket = (f, c, x, y, a, full) => f.at(c, x, y, a, () => {
  const wood = "#dca35c", dim = "#a86a34", cut = "#7a4724";
  f.shape(c, [[-10, -4.4], [-13, 0, -10, 4.4], [18, 5.6], [18, -5.6]], f.cel(0, -5, 0, 5, "#efc07c", wood, 0.5), 3.6);
  f.shape(c, [[18, -21], [50, -17], [56, 0, 50, 17], [18, 21]], f.cel(0, -20, 0, 20, wood, dim, 0.62), 4.4);
  for (const [p, q] of [[-13.6, -11], [-5.4, -4.4], [4.6, 3.8], [13, 10.6]]) f.line(c, [[22, p], [52 - Math.abs(q) * 0.12, q]], cut, 1.6);
  for (const [u, w] of [[27, 20], [45, 17.6]]) { f.line(c, [[u, -w], [u + 6.6, 0, u, w]], INK, 6.6); f.line(c, [[u, -w + 1], [u + 6.6, 0, u, w - 1]], "#e8d29a", 3.4); }
  f.at(c, 39.6, 0, -Math.PI / 2, () => {                                         // the hot-spring mark, burnt into the staves
    f.line(c, [[-6.4, 0], [-8, 5.6, 0, 5.6], [8, 5.6, 6.4, 0]], "#8e2a22", 2.4);
    for (const u of [-3.4, 0, 3.4]) f.line(c, [[u, 2.6], [u - 2.2, 0, u, -2.4], [u + 1.8, -4, u + 0.4, -6]], "#8e2a22", 1.8);
  });
  c.beginPath(); c.ellipse(18, 0, 7, 21, 0, 0, Math.PI * 2); f.shape(c, null, "#efc07c", 4);
  oval(f, c, 18.4, 0, 4.8, 17.6, "#5b3420"); if (full) { oval(f, c, 19.8, 0, 3.4, 16, "#7fd0e4"); f.line(c, [[18.6, -9], [18.2, 0, 18.8, 6]], "#e9fbff", 1.8); }
});
/* steam: soft curls that rise, swell and fade */
const steam = (f, c, list) => {
  if (f.mode !== "ink" || calm()) return;
  for (const [x, y, k, s] of list) {
    const e = (f.clock * 0.42 + k) % 1, u = x + Math.sin(e * 6 + k * 9) * 4, v = y - e * 34, w = Math.sin(e * Math.PI);
    c.globalAlpha = f.alpha * 0.6 * w; f.line(c, [[u, v], [u - 8 * s, v - 7 * s, u, v - 13 * s], [u + 8 * s, v - 19 * s, u + 1, v - 26 * s]], "#fff6e6", 5.4 * s * w + 1);
  }
  c.globalAlpha = f.alpha;
};
defineFoe({
  id: "saru", level: "n5", temper: "quick", name: "猿", sub: "SARU · THE HOT-SPRING MONKEY", call: "IT", size: 1.16,
  intro: "Straight out of the hot spring and still steaming. Its kanji has thirteen strokes, and it likes to count them on your head, with the bucket.",
  colors: { foe: "#ff7a5c", deep: "#7d2b22", glow: "#ffe3cf", slab: "#6a2a24", under: "#160d10", name: "#fff6e4" },
  palette: { robe: "#d3c3a6", trim: "#fdf6e6", skin: "#e8492f", helm: "#8c7a68", crest: "#aee4f2", cloth: "#31508f" },
  crest: [
    { fill: "#d3c3a6", stroke: "#140d1c", "stroke-width": "4", d: "M50-6 34-10 30 2 14 0 16 14-2 18 6 30-8 42 6 48-4 62 12 64 8 80 24 78 28 94 40 86 50 98 60 86 72 94 76 78 92 80 88 64 104 62 94 48 108 42 94 30 102 18 84 14 86 0 70 2 66-10Z" },
    { fill: "#8c7a68", d: "M16 14-2 18 6 30-8 42 6 48-4 62 12 64 8 80 24 78 28 94 40 86 50 98 30 70 22 40Z", opacity: ".75" },
    { fill: "#e8492f", stroke: "#140d1c", "stroke-width": "4", d: "M50 28Q36 16 24 26 14 38 22 52 16 66 26 76 36 88 50 88 64 88 74 76 84 66 78 52 86 38 76 26 64 16 50 28Z" },
    { fill: "#ff8f6c", d: "M28 64Q30 54 50 54 70 54 72 64 72 82 50 84 28 82 28 64Z" },
    { fill: "#fff3c4", stroke: "#140d1c", "stroke-width": "3", d: "M26 42Q36 34 46 44 40 54 28 50ZM74 42Q64 34 54 44 60 54 72 50Z" },
    { fill: "#140d1c", d: "M37.500 38.500A4.200 4.600 0 1 0 37.500 48 4.200 4.600 0 1 0 37.500 38.500ZM60 38.500A4.200 4.600 0 1 0 60 48 4.200 4.600 0 1 0 60 38.500ZM20 36 47 42V37L22 29ZM80 36 53 42V37L78 29ZM43 57 48 60 46 63ZM57 57 52 60 54 63Z" },
    { fill: "#5a1018", stroke: "#140d1c", "stroke-width": "3", d: "M32 68Q50 74 68 66 66 82 50 82 36 82 32 68Z" },
    { fill: "#fffaf0", d: "M35 70Q50 75 66 69L64 74Q50 79 37 74Z" },
    { fill: "#e6dacb", stroke: "#140d1c", "stroke-width": "4", d: "M10 14Q4 0 14-3 50-14 86-3 96 0 90 14 50 2 10 14Z" },
    { fill: "#fdf6e6", stroke: "#140d1c", "stroke-width": "4", d: "M16-1Q8-16 20-19 50-27 88-19L86-1Q50-11 16-1Z" },
    { fill: "#31508f", d: "M26-19.500 32-20.600 30-6.500 24-5ZM37-21.300 42-21.800 40-8 35-7.400ZM22 0 28-1.200 27 7 21 8.600ZM33-2.200 38-2.900 37 5 32 5.900Z" },
  ],
  build: { leg: [25, 26], arm: [35, 35], spine: 44, neck: 15, chains: [], gap: 124, size: 1.06, hop: 74 },
  // w: hand with the bucket, wa its direction · o: the free hand
  poses: {
    idle:   pose(-18, -28, 0.4, -0.04, 52, -53, 1.56, 18, 0, -26, 0, -19, -45),
    coil:   pose(-30, -24, 0.3, 0.02, -28, -112, -2.35, 10, 0, -40, 0, 32, -42),
    dash:   pose(2, -46, 0.42, -0.1, 2, -126, -2.0, 34, -30, -26, -22, 44, -72),
    strike: { ...pose(6, -50, 0.62, -0.3, 82, -98, 0.24, 42, -24, -34, -10, -30, -84), lift: -16 },
    follow: pose(6, -27, 0.8, -0.3, 74, -52, 0.72, 38, 0, -40, 0, -36, -64),
    hit:    pose(-22, -36, -0.3, -0.2, 34, -88, 0.5, 24, -9, -36, 0, -82, -84),
    win:    pose(-14, -36, 0.16, -0.1, 50, -108, -1.15, 16, 0, -28, 0, -4, -72),
    fall:   pose(-28, -28, -1.22, -0.64, -12, -38, 0, 30, -42, 20, -8, 6, -16),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, fur = P.robe, shade = "#9d8a74", dim = "#b09e85", dimmer = "#7d6c5c", strand = "#6e5c4e", red = P.skin, wine = "#a92a24", pink = "#ff8f6c", paw = "#c9604a", pawDim = "#8f3c34";
    const out = this.state === "defeat", hurt = this.state === "hit" || out, won = this.state === "win", go = this.state === "attack" && this.t < 0.62, now = this.clock, still = calm(), down = out ? clamp(-r.tilt / 1.45, 0, 1) : 0;
    // idle: it scratches; then the towel slips over its eyes and is pushed back
    const live = still ? 0 : this.state === "idle" ? clamp(this.t / 0.2, 0, 1) : this.state === "attack" ? clamp(1 - this.t / 0.05, 0, 1) : 0, u = now % 7;
    const slip = live * (ramp(u, 3.1, 3.7) - ramp(u, 4.7, 5.05)), lifts = live * (ramp(u, 4.1, 4.65) - ramp(u, 5.7, 6.2)), itch = live * (1 - ramp(u, 2.7, 3)) + live * ramp(u, 6.4, 6.7);
    // hot water bursts out over the samurai: the splash behind the bucket, the drops in front
    const e = this.state === "attack" && !still ? (this.t - PACE.impact / 1000 + 0.02) / 0.3 : 0;
    if (e > 0 && e < 1 && this.mode === "ink") landed(this, c, S, () => {
      const g = 0.6 + easeOut(e) * 0.75; c.globalAlpha = this.alpha * Math.min(1, (1 - e) * 3); c.translate(130, -90); c.scale(g, g);
      const crown = [[-30, 10], [-50, -4, -54, -24], [-44, -12, -34, -14], [-32, -34, -44, -50], [-24, -42, -17, -25], [-10, -40, -6, -64], [6, -46, 6, -26], [18, -34, 36, -50], [28, -32, 24, -15], [40, -14, 56, -20], [46, -2, 33, 6], [40, 14, 48, 32], [30, 20, 20, 17], [12, 24, 8, 42], [0, 26, -8, 18], [-20, 22, -36, 34], [-30, 20, -30, 10]];
      if (e < 0.6) { this.shape(c, crown, "#aee4f2", 3.4); this.flat(c, crown.map((q) => q.map((v) => v * 0.62)), "#e9fbff"); }
      c.globalAlpha = this.alpha;
    });
    c.save(); if (out) { c.rotate(-r.tilt); c.translate(0, -r.lift); }
    const ha = r.torso * 0.3 + r.head + slip * 0.06, H = [S.head[0] + 5, S.head[1] - 1], hs = 1.12;
    const inHead = (x, y) => [H[0] + (Math.cos(ha) * x - Math.sin(ha) * y) * hs, H[1] + (Math.sin(ha) * x + Math.cos(ha) * y) * hs];
    const reach = (sh, to, bend) => { const d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), h = toward(sh, to, Math.min(1, (B.arm[0] + B.arm[1] - 1) / (d || 1))); return { sh, h, el: joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend) }; };
    const fist = (h, a, col) => this.at(c, h[0], h[1], a, () => { this.shape(c, [[-7, -6], [0, -9, 6, -6.4], [9, 0, 6, 6.4], [0, 9, -7, 6]], col, 3.6); for (const y of [-2.4, 2]) this.line(c, [[1, y], [7, y]], pawDim, 1.7); });
    const open = (h, a, col) => this.at(c, h[0], h[1], a, () => { for (const [x, y, q] of [[4, -5, -0.35], [6, 0, 0], [4, 5, 0.35], [-1, -6, -1.2]]) this.at(c, x, y, q, () => this.limb(c, [0, 0], [9, 0], 3.2, 2.7, col, 1)); this.ball(c, 0, 0, 7.4, col, 3.6); this.flat(c, [[2, -6], [9, -5], [10, 0], [9, 5], [2, 6]], col); });
    const leg = (side, fx, fy, col, dk, skin) => {
      const hip = spine(side * 7, -1), kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -1); kn[1] = Math.min(kn[1], -11); const a = out ? -0.9 : clamp(-fy / 40, 0, 1) * (side > 0 ? -0.3 : 0.7);
      furry(this, c, kn, [fx, fy - 8], 9.5, 6.5, col, dk, 1);
      this.at(c, fx, fy - 7, a, () => {                                        // long toes, the big one apart
        this.shape(c, [[-9, -4], [-11, 7], [24, 7], [27, 3, 22, 1], [16, -1, 15, -3], [17, -8, 11, -8], [4, -8, 2, -5]], skin, 3.6);
        for (const x of [14, 19]) this.line(c, [[x, 6], [x - 1, 2.4]], pawDim, 1.7);
      });
      furry(this, c, hip, kn, 14, 10, col, dk, 1);
    };
    // the bucket flies up out of the hand and comes down over the head
    const b = out ? (() => { const e = clamp(this.t / 0.93, 0, 1), p = inHead(1, -13), q = toward([30, -84], p, e); return [q[0], q[1] - Math.sin(e * Math.PI) * 84, lerp(0.5, ha - Math.PI / 2 + 0.06 - Math.PI * 2, e)]; })() : null;
    const far = reach(spine(9, 37), [r.wx, r.wy], out ? 1 : r.wx < 10 ? -1 : 1);

    // short tuft of a tail
    this.at(c, ...spine(-17 + 13 * down, 4 - 8 * down), r.torso - 0.2, () => this.shape(c, [[8, -9], [-6, -13], [-5, -8], [-17, -9], [-12, -2], [-20, 3], [-9, 5], [-12, 12], [6, 9]], dim));
    if (!out) bucket(this, c, far.h[0], far.h[1], r.wa, this.state === "idle");
    furry(this, c, far.el, far.h, 8, 6, dim, dimmer, 1); furry(this, c, far.sh, far.el, 10.5, 8, dim, dimmer, 1);
    if (out) open(far.h, 2.6, pawDim); else fist(far.h, r.wa + Math.PI / 2, pawDim);
    leg(-1, r.bx, r.by, dim, dimmer, pawDim);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // hunched, thick wet fur; pressed flat when it lies on it
      c.scale(1 - 0.42 * down, 1);
      this.shape(c, [[16, -50], [29, -26, 19, 5], [0, 11, -18, 5], [-29, 1], [-25, -5], [-37, -12], [-29, -17], [-41, -27], [-31, -31], [-38, -43], [-26, -43], [-26, -56], [-12, -53]], this.cel(-38, -8, 26, -16, shade, fur, 0.42), 4.4);
      this.flat(c, [[14, -48], [27, -26, 17.4, 2], [6, 3], [10, -5], [4, -9], [9, -16], [3, -22], [9, -28], [4, -35]], "#efe4cc");
      for (const p of [[[-20, -34], [-14, -30], [-17, -24]], [[-17, -18], [-11, -14], [-14, -8]], [[-5, -30], [0, -26], [-3, -20]]]) this.line(c, p, strand, 2.2);
    });
    leg(1, r.fx, r.fy, fur, shade, paw);
    // small indigo towel round the hips
    this.at(c, r.hx, r.hy, out ? r.torso : r.torso * 0.55, () => {
      const cloth = P.cloth;
      this.shape(c, [[-21, -13], [0, -7, 22, -13], [28, 6], [20, 13, 11, 11], [3, 15, -6, 12], [-15, 15, -25, 9]], this.cel(-24, 0, 26, 0, "#1d2f5e", cloth, 0.4), 4);
      for (const [x, y] of [[-14, 3], [-2, 6], [10, 5], [20, 1], [4, -2], [-9, -4], [15, -5]]) this.line(c, [[x - 3.6, y + 1], [x, y - 4, x + 3.6, y + 1]], "#dfe9f6", 1.7);
      this.shape(c, [[-22, -16], [0, -9, 23, -16], [23, -10], [0, -3, -22, -10]], "#4a6db0", 3.2);
      this.shape(c, [[8, -13], [4, 0], [9, 5], [12, -1], [17, 4], [19, -4], [14, -13]], cloth, 3); this.ball(c, 12, -11, 4.6, "#4a6db0", 3);
    });
    const near = reach(spine(-7, 35), (() => {
      const flank = [r.ox + (still ? 0 : Math.sin(now * 21) * 3 * itch), r.oy + (still ? 0 : Math.cos(now * 21) * 4.5 * itch)];
      return won ? inHead(-7, 15) : toward(flank, inHead(-24 + slip * 8, -21 + slip * 17), lifts);
    })(), hurt ? -1 : 1);
    const capped = out && this.t > 0.8; if (capped) bucket(this, c, b[0], b[1], b[2], false);
    if (lifts > 0) near.el = toward(near.el, joint(...near.sh, ...near.h, B.arm[0], B.arm[1], -1), ramp(lifts, 0.1, 0.6));          // the elbow swings out behind, off the face
    this.at(c, H[0], H[1], ha, () => {
      c.scale(hs, hs);
      // the ruff
      this.shape(c, [[-2, -30], [-10, -34], [-14, -27], [-28, -25], [-26, -16], [-38, -10], [-31, -4], [-42, 5], [-32, 8], [-38, 19], [-27, 18], [-27, 29], [-15, 24], [-9, 34], [-1, 26], [8, 32], [14, 24], [23, 26], [25, 17], [34, 15], [30, 7], [37, -1], [30, -7], [33, -17], [25, -19], [23, -29], [14, -28], [11, -34], [5, -29], [1, -35]], this.cel(-40, 4, 34, -6, shade, fur, 0.4), 4.2);
      for (const p of [[[-23, -14], [-28, -8]], [[-26, 9], [-31, 13]], [[-17, 16], [-20, 22]], [[-5, 24], [-6, 28]]]) this.line(c, p, strand, 2.2);
      // ear
      this.shape(c, [[-16, -6], [-23, -13, -27, -4], [-28, 5, -18, 6]], paw, 3.2); this.line(c, [[-18, -3], [-23, -5, -22, 2]], pawDim, 2);
      // the naked face: brow, cheeks and a broad muzzle
      this.shape(c, [[-11, -11], [-6, -21, 4, -17], [9, -15, 13, -17], [23, -20, 26, -10], [29, -3, 25, 3], [31, 8, 30, 14], [25, 25, 10, 24], [-7, 24, -9, 11], [-16, 2, -11, -11]], this.cel(-13, 4, 29, -4, wine, red, 0.32), 3.8);
      this.flat(c, [[0, 10], [1, 3, 13, 3], [26, 2, 29, 10], [28, 22, 13, 22.4], [0, 22, 0, 10]], pink);
      const shut = blink(this, 3.3, 0.24) > 0.4;
      if (hurt) { cross(this, c, 0, -4, 4, INK, 3); cross(this, c, 19, -4.6, 3.4, INK, 3); }
      else if (won) {
        this.line(c, [[14, -2.4], [19, -9, 24, -3]], INK, 3); this.line(c, [[-9.6, -9], [-1, -15, 7.4, -8]], INK, 3.2);
        this.flat(c, [[-7.4, -5], [0, -11, 6.8, -4], [5, 7, -2, 8], [-7, 5, -7.4, -5]], "#ffb3a0"); this.flat(c, [[-7.4, -5], [0, -11, 6.8, -4], [3, 4, -7.4, -5]], "#fff3c4"); dot(this, c, 1.4, -4.6, 3.2, INK); dot(this, c, 2.6, -5.8, 1.1, "#fff");
      } else if (shut) { this.line(c, [[-6, -2], [0, -9, 6.4, -2]], INK, 3); this.line(c, [[14, -2.4], [19, -9, 24, -3]], INK, 3); }
      else {
        this.flat(c, [[-7.4, -5], [0, -11, 6.8, -2.4], [0, 4, -7.4, -5]], "#fff3c4"); this.flat(c, [[24.6, -6], [19, -11, 13.4, -3], [18.6, 3, 24.6, -6]], "#fff3c4");
        dot(this, c, 1.8, -3.6, 3.3, INK); dot(this, c, 19.4, -4.2, 2.9, INK); dot(this, c, 3, -4.8, 1.1, "#fff"); dot(this, c, 20.4, -5.2, 1, "#fff");
        const w = go ? 1.6 : 0;
        this.line(c, [[-9.6, -8], [-1, -13 + w, 7.4, -4.4 + w]], INK, 3.2); this.line(c, [[26, go ? -9 : -12], [19, -15 + w * 2, 12.8, go ? -4.4 : -8]], INK, 3);
        this.line(c, [[-6, 3.4], [-1, 5.4, 4, 2.6]], wine, 1.9);
      }
      this.line(c, [[9, -7], [8.4, 0]], wine, 2); this.line(c, [[12, -7], [12.8, 0]], wine, 2);
      this.flat(c, [[9.6, 6.6], [12, 4.6, 14.4, 7], [12.6, 8.6]], INK); this.flat(c, [[22, 6.4], [19.6, 4.6, 17.8, 7], [19.6, 8.4]], INK);
      if (hurt) this.shape(c, [[6, 14], [13, 9, 21, 13.4], [23, 21, 14, 20.4], [5, 21, 6, 14]], "#5a1018", 2.8);
      else {
        const jaw = go || won ? 4 : 0;
        this.shape(c, [[-1, 10.6], [14, 15.6, 28.6, 9.6], [28, 20 + jaw, 14, 20.6 + jaw], [1, 20.6 + jaw, -1, 10.6]], "#5a1018", 2.8);
        this.flat(c, [[0.6, 12], [14, 16.6, 27.4, 11], [26.6, 15], [14, 20, 2, 16]], "#fffaf0"); for (const x of [7, 13, 19]) this.line(c, [[x, 13.6], [x, 18]], INK, 1.2);
        if (go || won) { this.flat(c, [[2, 14], [6, 15.4], [4.6, 21]], "#fffaf0"); this.flat(c, [[26.8, 13], [23.4, 14.6], [24.6, 20]], "#fffaf0"); this.flat(c, [[8, 23.4], [15, 18, 22, 23], [14, 25.4, 8, 23.4]], "#f0607c"); }
        if (won) { const w = still ? 0 : Math.sin(now * 9) * 2.4; this.shape(c, [[8, 19], [15, 16, 22, 19], [25 + w * 0.6, 30, 21 + w, 38], [15 + w, 43, 10 + w, 37], [8 + w * 0.4, 30, 8, 19]], "#f0607c", 3); this.line(c, [[15, 21], [16 + w * 0.5, 28, 15.6 + w, 33]], "#b8354f", 1.9); }
      }
      // fringe
      const lock = [[-14, -5], [-12, -13], [-7, -8], [-2, -17], [3, -12], [8, -18], [13, -11], [17, -18], [22, -12], [26, -16], [28, -9]];
      this.flat(c, [...lock, [30, -18], [26, -26], [6, -28], [-15, -24], [-20, -12]], this.cel(-40, 4, 34, -6, shade, fur, 0.4)); this.line(c, lock, INK, 3);
    });
    // the folded towel: on the head, over the eyes, or on the belly
    const T = out ? (() => { const e = clamp(this.t / 0.9, 0, 1), a = inHead(4, -29), q = toward(a, [-27, -49], e); return [q[0], q[1] - Math.sin(e * Math.PI) * 40, lerp(ha, 0.16, e)]; })() : [...inHead(4 + slip * 9, -29 + slip * 21 - (go ? 3 : 0)), ha + slip * 0.24];
    this.at(c, T[0], T[1], T[2], () => {
      const flop = still ? 0 : go ? -5 : Math.sin(now * 2.2) * 0.8;
      for (const [y, l, q] of [[4, 0, 1], [-5, 3, 0]]) {
        this.shape(c, [[-28 + l, y - 4], [0, y - 8, 25 - l, y - 5], [32 - l, y - 3, 30 - l, y + 5 + flop * q], [27 - l, y + 6 + flop * q], [2, y + 1, -27 + l, y + 6 + flop * q]], this.cel(0, y - 7, 0, y + 6, P.trim, "#d3c6b8", 0.6), 3.8);
        for (const x of [13 - l, 18.6 - l]) this.line(c, [[x, y - 4.6], [x + 1.6, y - 1, x + 1.4, y + 2.6]], P.cloth, 2.8);
      }
    });
    if (out && !capped) bucket(this, c, b[0], b[1], b[2], false);
    furry(this, c, near.el, near.h, 9, 7, fur, shade, 1); furry(this, c, near.sh, near.el, 12, 9, fur, shade, 1);
    open(near.h, Math.atan2(near.h[1] - near.el[1], near.h[0] - near.el[0]) + (itch ? 0.5 : won ? 0.5 : 0), paw);

    // drops and steam
    if (down < 0.5) for (const [x, y] of [[-25, 22], [-20, 40], [2, 8]]) this.at(c, ...spine(x, y), 0, () => { this.flat(c, [[0, -4], [3.4, 1, 0, 3.4], [-3.4, 1, 0, -4]], "#c9f0f8"); });
    if (this.state === "idle" && !still) { const e = (now * 0.8) % 1; if (e > 0.3) drop(this, c, near.el[0] - 2, Math.min(-3, near.el[1] + 10 + 90 * (e - 0.3) * (e - 0.3)), Math.PI / 2 + Math.PI, 2.4); }
    if (!go) steam(this, c, [[r.hx - 24, r.hy - 56, 0.1, 0.9], [H[0] + 6, H[1] - 40, 0.45, 1], [H[0] - 24, H[1] - 30, 0.8, 0.8], ...(this.state === "idle" ? [[far.h[0] + 8, far.h[1] + 6, 0.62, 0.8]] : [])]);
    if (won && !still) for (let i = 0; i < 4; i++) { const e = (now * 0.9 + i * 0.27) % 1; drop(this, c, far.h[0] + 4 + i * 7, Math.min(-3, far.h[1] - 12 + 120 * e * e), -Math.PI / 2, 2.8 * (1 - e * 0.3)); }
    c.restore();
    if (e > 0 && e < 1) landed(this, c, S, () => {
      const k = 1 - Math.pow(e, 3);
      c.globalAlpha = this.alpha * Math.min(1, (1 - e) * 3);
      for (const [x, y, s] of [[-50, -150, 5], [-10, -210, 6], [46, -190, 5], [96, -120, 6.4], [120, -30, 4.6], [-90, -80, 4.4], [70, -240, 4], [20, -120, 4.4]]) { const t = 0.07 + e * 0.24; drop(this, c, 118 + x * t * 2.2, -100 + y * t * 2.2 + 620 * t * t, Math.atan2(y * 2.2 + 1240 * t, x * 2.2), s * k); }
      c.globalAlpha = this.alpha;
    });
  },
});

/* ===== Haniwa: a clay soldier off a king's grave. It is hollow, it dances, and its arms come off ===== */
const CLAY = "#e07a3f", LIT = "#f4a266", DIM = "#a94d28", CUT = "#74301f", HOLE = "#260e14", FACE = "#f3ab72", CHALK = "#fbe3bd";
/* broken pieces: where each lies in the end [x, y, turn] */
const REST = { base: [6, -32, -1.72], chest: [-52, -25, -1.98], head: [-112, -6, -0.24], near: [50, -8, 3.12], sword: [-64, -6, 3.2] };
const chunk = (f, c, x, y, a, s, col = CLAY) => f.at(c, x, y, a, () => { f.shape(c, [[-s, -s * 0.5], [s * 0.3, -s], [s, -s * 0.1], [s * 0.5, s * 0.8], [-s * 0.7, s * 0.6]], col, 2.8); f.flat(c, [[-s, -s * 0.5], [-0.1 * s, 0.1 * s], [-s * 0.7, s * 0.6]], DIM); });
/* a stubby bent tube of an arm with a mitten; loose = the open end shows */
const tubeArm = (f, c, a, a1, a2, dark, loose) => {
  const el = [a[0] + Math.cos(a1) * 27, a[1] + Math.sin(a1) * 27], h = [el[0] + Math.cos(a2) * 25, el[1] + Math.sin(a2) * 25], col = dark ? "#c26231" : CLAY, dim = dark ? "#8a3c22" : DIM, lit = dark ? CLAY : LIT;
  f.at(c, h[0], h[1], a2, () => {
    const s = Math.sin(a2 - a1) < 0 ? -1 : 1; c.scale(1, s);
    f.shape(c, [[-3, 4], [0, 17, 9, 17], [14, 14, 9, 6]], lit, 3.8);             // thumb
    f.shape(c, [[-5, -9], [10, -12, 24, -9], [30, 0, 24, 9], [10, 11, -5, 9]], lit, 4);
    f.flat(c, s > 0 ? [[-5, 3], [12, 5, 26, 4], [24, 8.6], [10, 10, -5, 8]] : [[-5, -3], [12, -5, 26, -4], [24, -8.6], [10, -11, -5, -8]], col);
    for (const y of [-4, 1.4]) f.line(c, [[14, y], [25, y * 1.1]], dim, 2);
  });
  const p = [a, [...el, ...h]];
  wire(f, c, p, dim, 14.4, 7.6);
  f.line(c, p.map((q) => q.map((v, i) => v + (i % 2 ? -2.2 : 0.8))), col, 9.4); f.line(c, p.map((q) => q.map((v, i) => v + (i % 2 ? -5 : 1.4))), lit, 2.4);
  f.at(c, h[0], h[1], a2, () => f.shape(c, [[-8, -9.6], [-3, -9.6], [-1, 0, -3, 9.6], [-8, 9.6], [-6, 0, -8, -9.6]], lit, 3));
  if (loose) f.at(c, a[0], a[1], a1, () => { oval(f, c, -5, 0, 5.4, 9.4, col, 3.8); oval(f, c, -5.6, 0, 3, 6, HOLE); });
};
/* a drilled hole: the thickness of the clay shows on the lower edge */
const drill = (f, c, x, y, w, h) => { oval(f, c, x, y, w, h, CHALK, 3); oval(f, c, x - 0.7, y - 1, w - 1.5, h - 1.8, HOLE); };
/* fine scratches of the potter's brush */
const combed = (f, c, list) => { if (f.mode !== "ink") return; c.beginPath(); for (const [x, y, u, v] of list) { c.moveTo(x, y); c.lineTo(u, v); } c.strokeStyle = "#bd5b2e"; c.lineWidth = 1.5; c.stroke(); };
const grass = (f, c, x, y, sway) => f.at(c, x, y, sway * 0.5, () => {
  for (const [u, v, w] of [[-13, -14, -7], [12, -16, 6], [-5, -23, -3], [4, -20, 2]]) f.shape(c, [[-3, 2], [w - 3, v * 0.6, u + sway * 6, v], [w + 3, v * 0.5, 3, 2]], u < 0 ? "#6f9a35" : "#9cc648", 2.8);
});
defineFoe({
  id: "haniwa", level: "n5", temper: "heavy", name: "埴輪", sub: "HANIWA · THE CLAY SOLDIER", call: "IT", size: 1.02,
  intro: "Fifteen centuries it stood guard on a king’s grave. Then someone read the inscription aloud, correctly. It has not got over it yet.",
  colors: { foe: "#e07a3f", deep: "#7a3218", glow: "#ffe0bd", slab: "#5f2a18", under: "#170c0a", name: "#fff6e4" },
  palette: { robe: "#e07a3f", trim: "#f4a266", skin: "#e07a3f", helm: "#a94d28", crest: "#ffe27a", cloth: "#6f9a35" },
  crest: [
    { fill: "#9cc648", stroke: "#140d1c", "stroke-width": "3", d: "M20 6Q14-10 2-14 10-18 20-8 20-20 28-26 32-18 30-8 36-18 46-20 38-8 36 2Z" },
    { fill: "#f3ab72", stroke: "#140d1c", "stroke-width": "4", d: "M20 34H80V78Q74 96 50 100 26 96 20 78Z" },
    { fill: "#a94d28", d: "M20 34H34V94Q22 88 20 78Z" },
    { fill: "#fbe3bd", stroke: "#140d1c", "stroke-width": "3.4", d: "M36 46A9 10 0 1 0 36 66 9 10 0 1 0 36 46ZM64 46A9 10 0 1 0 64 66 9 10 0 1 0 64 46ZM50 68A8.500 10 0 1 0 50 88 8.500 10 0 1 0 50 68Z" },
    { fill: "#260e14", d: "M36 47.500A7.400 7.600 0 1 0 36 62.700 7.400 7.600 0 1 0 36 47.500ZM64 47.500A7.400 7.600 0 1 0 64 62.700 7.400 7.600 0 1 0 64 47.500ZM50 69.500A7 7.600 0 1 0 50 84.700 7 7.600 0 1 0 50 69.500Z" },
    { fill: "#ffe27a", d: "M38 53A3 3 0 1 0 38 59 3 3 0 1 0 38 53ZM66 53A3 3 0 1 0 66 59 3 3 0 1 0 66 53Z" },
    { fill: "#e07a3f", stroke: "#140d1c", "stroke-width": "4", d: "M6 30 24 34Q24 56 32 74L24 88Q4 84 6 30ZM94 30 76 34Q76 56 68 74L76 88Q96 84 94 30Z" },
    { fill: "#a94d28", d: "M8 32 16 34Q14 62 25 84 6 80 8 32Z" },
    { fill: "#e07a3f", stroke: "#140d1c", "stroke-width": "4", d: "M4 34Q2-8 50-10 98-8 96 34 74 28 60 32L50 46 40 32Q26 28 4 34Z" },
    { fill: "#a94d28", d: "M6 31Q4-6 44-8 20 4 20 28Z" },
    { fill: "#f4a266", stroke: "#140d1c", "stroke-width": "3", d: "M44-10H56V30L50 42 44 30Z" },
    { fill: "#f4a266", stroke: "#140d1c", "stroke-width": "2.6", d: "M14 18A4 4 0 1 0 14 26 4 4 0 1 0 14 18ZM31 15A4 4 0 1 0 31 23 4 4 0 1 0 31 15ZM69 15A4 4 0 1 0 69 23 4 4 0 1 0 69 15ZM86 18A4 4 0 1 0 86 26 4 4 0 1 0 86 18Z" },
  ],
  build: { leg: [10, 10], arm: [27, 25], spine: 97, neck: 20, chains: [], gap: 128, size: 1, hop: 30 },
  /* hx, hy: middle of the foot of the tube · n1, n2 and f1, f2: directions of upper and lower arm, near and far · off: the far arm has come loose and is held in the near hand · wa: its direction */
  poses: {
    idle:   more({ n1: 3.62, n2: 4.5, f1: 0.5, f2: 1.35, off: 0 }, -8, 0, 0, 0, 0, 0, -2.3, 18, 0, -18, 0, 0, 0),
    coil:   more({ n1: 3.7, n2: 4.3, f1: 0.2, f2: 0.4, off: 1 }, -20, 0, -0.24, -0.08, 0, 0, -2.5, 6, 0, -30, 0, 0, 0),
    dash:   more({ n1: 4.4, n2: 4.9, f1: 0, f2: 0, off: 1 }, -2, 0, 0.12, 0.04, 0, 0, -1.6, 16, 0, -20, 0, 0, 0),
    strike: more({ n1: 6.42, n2: 6.3, f1: 0, f2: 0, off: 1 }, 2, 0, 0.32, 0.06, 0, 0, -0.26, 30, 0, -10, 0, 0, 0),
    follow: more({ n1: 6.6, n2: 6.7, f1: 0, f2: 0, off: 1 }, 2, 0, 0.36, 0.14, 0, 0, 0.34, 30, 0, -10, 0, 0, 0),
    hit:    more({ n1: 3.5, n2: 3.9, f1: -0.5, f2: -1, off: 0 }, -20, 0, -0.26, -0.18, 0, 0, -2, 4, 0, -34, 0, 0, 0),
    win:    more({ n1: 3.6, n2: 4.4, f1: 0, f2: 0, off: 1 }, -8, 0, -0.04, -0.06, 0, 0, -1.95, 18, 0, -18, 0, 0, 0),
    fall:   more({ n1: 3.4, n2: 3.6, f1: 0.42, f2: 0.05, off: 0 }, -4, 0, -1.5, 0, 0, 0, 0, 18, 0, -8, 0, 0, 0),
  },
  draw(c, S) {
    const r = { ...S.r }, now = this.clock, still = calm(), t = this.t, out = this.state === "defeat", hurt = this.state === "hit" || out, won = this.state === "win", go = this.state === "attack" && t < 0.62;
    // the dance: rock to one side, hold, and swap the arms
    const live = still ? 0 : this.state === "idle" || won ? clamp(t / 0.3, 0, 1) : this.state === "attack" ? clamp(1 - t / 0.05, 0, 1) : 0, beat = clamp(Math.sin(now * 3.1) * 2.6, -1, 1) * live, hopY = Math.pow(Math.abs(Math.cos(now * 3.1)), 6) * live;
    r.torso += beat * 0.075; r.head -= beat * 0.06; r.hy -= hopY * 5;
    if (!won) { r.n1 = lerp(r.n1, Math.PI + beat * 0.5, live); r.n2 = lerp(r.n2, Math.PI + beat * 1.35, live); r.f1 = lerp(r.f1, beat * 0.5, live); r.f2 = lerp(r.f2, beat * 1.35, live); } else r.wa += beat * 0.22;
    c.save();
    let swing = 0; const broke = out ? clamp((t - 0.66) / 0.24, 0, 1) : 0;
    if (out) { c.rotate(-r.tilt); c.translate(0, -r.lift); r.hy = 0; if (t > 0.38) { const e = clamp((t - 0.38) / 0.28, 0, 1); r.torso = lerp(-0.26, -1.46, e * e); r.hx = lerp(-20, -4, e); r.n1 = lerp(3.5, 4.7, e); r.n2 = lerp(3.9, 4.8, e); swing = 1.7 * e; } }
    const a = r.torso, sn = Math.sin(a), cs = Math.cos(a), X = r.hx, Y = r.hy - 25 * Math.abs(sn), p = (x, y) => [X + cs * x - sn * y, Y + sn * x + cs * y];
    /* draw a part in the body's frame, or, once broken, on its way to where it comes to rest; (x, y) = its own middle */
    const part = (name, x, y, turn, draw) => {
      const q = p(x, y), R = REST[name], e = broke, hop = Math.sin(e * Math.PI) * 16;
      this.at(c, lerp(q[0], R[0], e), lerp(q[1], R[1], e) - hop, lerp(a + turn, R[2], e), draw);
    };
    const drop = r.off > 0.5 || (this.state === "attack" && r.off > 0.02), sock = p(23, -87), nsh = p(-22, -87);
    const nh = [nsh[0] + Math.cos(r.n1 + a) * 27 + Math.cos(r.n2 + a) * 31, nsh[1] + Math.sin(r.n1 + a) * 27 + Math.sin(r.n2 + a) * 31];
    const loose = () => { const k = clamp(r.off, 0, 1), o = toward(sock, nh, k), up = Math.sin(k * Math.PI) * 34; tubeArm(this, c, [o[0], o[1] - up], lerp(r.f1 + a, r.wa - 0.1, k), lerp(r.f2 + a, r.wa + 0.14, k), false, true); };
    /* the far arm stays on the breast, whatever happens to that */
    const bust = () => { const q = p(0, -80), R = REST.chest, w = lerp(a, R[2], broke), x = lerp(q[0], R[0], broke), y = lerp(q[1], R[1], broke) - Math.sin(broke * Math.PI) * 16; return [[x + Math.cos(w) * 23 + Math.sin(w) * 7, y + Math.sin(w) * 23 - Math.cos(w) * 7], w]; };
    if (!drop) { const [o, w] = broke ? bust() : [sock, a]; tubeArm(this, c, o, r.f1 + w, r.f2 + w, true); }
    if (drop && r.off < 0.6 || won) loose();

    part("base", 0, -32, 0, () => {
      c.translate(0, 32);
      this.shape(c, [[-21, -44], [-25, -2], [0, 7, 25, -2], [21, -44]], this.cel(-25, 0, 25, 0, DIM, CLAY, 0.36), 4.6);
      this.flat(c, [[16, -40], [19.4, -40], [23, -2.4], [18, 0]], LIT);
      combed(this, c, [[-5, -34, -6, -20], [0, -33, 0, -19], [-10, -34, -11, -22], [-4, -5, -4, 1], [2, -5, 2, 2], [14, -5, 14, 1], [-12, -6, -13, -1], [15, -32, 16, -20]]);
      drill(this, c, 6, -23, 6, 6.4);
      this.shape(c, [[-25.4, -15], [0, -6, 25.4, -15], [26.4, -9], [0, 1, -26.4, -9]], this.cel(-26, 0, 26, 0, "#c26231", LIT, 0.36), 3.4);
      this.line(c, [[-25, -2], [-18, -5], [-19, -9]], INK, 1.8);
      if (broke) { this.shape(c, [[-20, -62], [-14, -72], [-8, -64], [-1, -74], [6, -65], [13, -71], [20, -62], [0, -54]], HOLE, 4); this.line(c, [[-19, -61], [0, -53, 19, -61]], LIT, 3); }
      // skirt of clay plates
      this.shape(c, [[-19, -65], [-25, -50, -34, -35], [0, -21, 34, -35], [25, -50, 19, -65], [0, -58, -19, -65]], this.cel(-34, 0, 34, 0, DIM, CLAY, 0.38), 4.4);
      this.flat(c, [[14, -60], [18, -61], [24, -48, 31.4, -35], [23, -31.6], [19, -46, 14, -60]], LIT);
      for (const [y, w, d] of [[-55, 22.6, 6.4], [-45.6, 27.6, 7]]) this.line(c, [[-w, y], [0, y + d * 2, w, y]], CUT, 2.3);
      for (const [x, y, k] of [[-17, -51, 1.16], [-8, -48.6, 1.1], [2, -48, 1], [12, -49, 1.12], [-22, -41, 1.12], [-11, -37.6, 1.1], [1, -36.6, 1], [13, -37.8, 1.1], [24, -41.6, 1.1]]) this.line(c, [[x, y], [x * k, y + 6.6]], CUT, 1.8);
      for (const [x, y, w] of [[-26, -36.4, 3.6], [-15.6, -32, 4.4], [-4, -30, 5], [8, -30, 5], [19.4, -32.6, 4.4], [28, -36.6, 3]]) this.flat(c, [[x - w, y + Math.abs(x) * 0.02], [x + 0.4, y - 7], [x + w, y - x * 0.03]], CHALK);      // rubbed chalk
      if (hurt) this.line(c, [[-24, -50], [-14, -44], [-17, -36], [-8, -29]], INK, 3);
    });
    part("chest", 0, -80, 0, () => {
      c.translate(0, 80);
      if (broke) this.shape(c, [[-20, -70], [-15, -56], [-8, -63], [0, -52], [7, -61], [14, -54], [20, -70]], HOLE, 4);
      this.shape(c, [[-18, -64], [-19, -76, -28, -83], [-30, -93, -15, -97], [0, -99, 15, -97], [30, -93, 28, -83], [19, -76, 18, -64], [0, -56, -18, -64]], this.cel(-29, 0, 29, 0, DIM, CLAY, 0.38), 4.6);
      this.flat(c, [[16, -95], [27.6, -91, 25.6, -84], [17, -76, 16, -65], [11, -63], [12, -78, 20, -86]], LIT);
      this.line(c, [[-20, -76], [0, -68, 20, -76]], CUT, 2.3); this.line(c, [[-27, -85], [0, -76, 27, -85]], CUT, 2.3);
      for (const [x, y] of [[-14, -80], [-4, -77.4], [-10, -71.6], [-1, -70]]) this.line(c, [[x, y], [x, y + 6]], CUT, 1.8);
      this.shape(c, [[9, -76], [0, -83], [1, -71]], LIT, 2.8); this.shape(c, [[9, -76], [18, -84], [18, -72]], LIT, 2.8); this.ball(c, 9, -76.6, 2.8, CLAY, 2.6);     // clay bow
      for (const [x, y, q] of [[-22, -79, 1.4], [22, -90, 1.2], [-8, -90, 1.2], [3, -88, 1.4], [13, -66, 1.1]]) dot(this, c, x, y, q, CUT);
      if (drop && !broke) drill(this, c, 25, -87, 5, 7.4);
      // belt
      this.shape(c, [[-20, -68], [0, -60, 20, -68], [21, -61], [0, -52, -21, -61]], this.cel(-21, 0, 21, 0, "#c26231", LIT, 0.36), 3.6);
      if (hurt) this.line(c, [[24, -86], [14, -82], [16, -74], [6, -70], [8, -62]], INK, 3);
    });
    // sword, one piece with its sheath
    part("sword", -8, -56, 2.72 + swing, () => {
      this.shape(c, [[-14, -4.6], [32, -5.4], [42, -4, 42, 0], [42, 5, 32, 5.4], [-14, 4.6]], this.cel(0, -5, 0, 5, DIM, CLAY, 0.42), 3.8);
      for (const x of [-4, 10, 26]) this.shape(c, [[x, -5.8], [x + 4, -5.8], [x + 4, 5.8], [x, 5.8]], LIT, 2.6);
      this.shape(c, [[-14, -3], [-28, -3], [-28, 3], [-14, 3]], CLAY, 3.4); this.shape(c, [[-13, -8], [-17, -8], [-17, 8], [-13, 8]], LIT, 3);
      oval(this, c, -31, 0, 5.4, 6.4, CLAY, 3.4);
    });
    part("head", 0, -96, r.head, () => {
      // neck and face, one tube
      if (broke) this.shape(c, [[-17, -4], [-13, 6], [-6, 1], [1, 8], [8, 2], [15, 7], [19, -4]], DIM, 4);
      this.shape(c, [[-18, 1], [-22, -20, -20, -44], [26, -44], [27, -20, 21, 1], [2, 8, -18, 1]], this.cel(-22, 0, 27, 0, CLAY, FACE, 0.3), 4.4);
      this.line(c, [[-17, -2], [2, 4.6, 20, -2]], CUT, 2);
      drill(this, c, 0.6, -24, 7, 7.6); drill(this, c, 18.6, -24.4, 5.8, 7.2); drill(this, c, 10.4, -8.6, 6.2, 7.4 + (go || hurt ? 1.4 : 0));
      this.shape(c, [[8, -29], [13, -29], [14.6, -19, 11, -18], [7, -19, 8, -29]], CHALK, 2.6);
      // two small lights look out
      if (this.mode === "ink" && !(out && broke > 0.4)) {
        const lid = 1 - blink(this, 3.9, 0.26), gx = still || go ? 1.4 : Math.sin(now * 0.8) * 2, fl = still ? 1 : 0.92 + 0.08 * Math.sin(now * 9);
        for (const [x, y, s] of [[0.2, -25, 1], [18.2, -25.4, 0.86]]) {
          if (hurt) { cross(this, c, x, y, 2.6 * s, "#ffe27a", 2); continue; }
          if (won) { this.line(c, [[x - 3.4 * s, y + 1.6], [x, y - 4.4, x + 3.4 * s, y + 1.6]], "#ffe27a", 2.4); continue; }
          c.globalAlpha = this.alpha * 0.32 * lid; dot(this, c, x + gx * s, y, 5 * s * fl, "#ffb03a"); c.globalAlpha = this.alpha;
          oval(this, c, x + gx * s, y, 2.5 * s * fl, Math.max(0.3, (go ? 3.4 : 2.7) * s * lid), "#fff0a0");
        }
      }
      // helmet: cheek plates, bowl, ridge and studs
      this.shape(c, [[24, -42], [33, -42], [35, -20, 29, -3], [23, -8], [27, -24, 24, -42]], CLAY, 3.8);
      this.shape(c, [[-29, -42], [-7, -40], [-11, -24, -4, -7], [-12, 2], [-34, 0, -29, -42]], this.cel(-31, 0, -4, 0, DIM, CLAY, 0.5), 4);
      this.line(c, [[-28, -27], [-18, -24, -11, -26]], CUT, 2); this.line(c, [[-28, -14], [-18, -10, -10, -13]], CUT, 2);
      const sway = still ? 0.1 : Math.sin(now * 2.1) * 0.16 - beat * 0.2;
      grass(this, c, -16, -64, sway);
      this.shape(c, [[-31, -40], [-33, -72, 4, -74], [37, -72, 35, -40], [22, -46, 17, -42], [11, -31], [5, -42], [-10, -46, -31, -40]], this.cel(-31, 0, 35, 0, DIM, CLAY, 0.36), 4.6);
      this.flat(c, [[14, -72], [33, -68, 32.6, -44], [26, -45], [28, -62, 14, -72]], LIT);
      this.line(c, [[-30, -52], [0, -59, 5, -55]], CUT, 2.3); this.line(c, [[16, -55], [24, -58, 34, -52]], CUT, 2.3);
      this.shape(c, [[4, -76], [14, -76], [16, -60, 15, -43], [11, -33], [6, -43], [6, -60, 4, -76]], LIT, 3.4);
      for (const [x, y] of [[-24, -46.4], [-12, -49.4], [-1, -50], [21, -49], [30, -46.6]]) this.ball(c, x, y, 2.5, LIT, 2.4);
      this.line(c, [[-16, -66], [-20, -60], [-13, -57], [-17, -52]], INK, 2.4);
      this.shape(c, [[2, -74], [3, -82], [9, -79], [16, -84], [17, -74]], CLAY, 3.6);                                // stump of a lost plume
      if (hurt) this.line(c, [[33, -56], [25, -60], [22, -54]], INK, 3);
    });
    if (broke) {
      const lay = (name, sh, a1, a2, dk) => { const R = REST[name], o = toward(sh, R, broke); tubeArm(this, c, [o[0], o[1] - Math.sin(broke * Math.PI) * 46], lerp(a1 + a, R[2], broke), lerp(a2 + a, R[2] + 0.18, broke), dk, true); };
      lay("near", nsh, r.n1, r.n2 - 0.2, false);
    } else {
      if (drop && !won && r.off >= 0.6) loose();
      tubeArm(this, c, nsh, r.n1 + a, r.n2 + a, false);
    }

    // chips, dust and the slap
    if (this.state === "hit" && !still && t < 0.5) for (const [x, y, u, v, s] of [[18, -120, 130, -150, 6], [16, -100, 70, -220, 4.6], [22, -84, 170, -70, 5], [6, -140, -20, -200, 4]]) chunk(this, c, x + u * t, Math.min(-4, y + v * t + 520 * t * t), t * 9, s);
    if (broke) {
      for (const [x, y, s, q] of [[62, -4, 5.6, 0.3], [-86, -4, 5, 1.4], [-146, -5, 6.4, 2.2], [-30, -3, 4, 0.8]]) chunk(this, c, lerp(-60, x, easeOut(broke)), y - Math.sin(broke * Math.PI) * 30, q + (1 - broke) * 6, s);
      if (this.mode === "ink" && !still) {
        const e = clamp((t - 0.66) / 0.5, 0, 1);
        if (e < 1) { c.globalAlpha = this.alpha * (1 - e) * 0.6; for (const [x, s, d] of [[-120, 15, -30], [-80, 12, -12], [-30, 13, 14], [10, 14, 34]]) { const X = x + d * easeOut(e), q = s * (0.5 + e * 0.4); c.beginPath(); for (const [u, v, w] of [[-1, 0.2, 0.62], [0, -0.1, 0.9], [1, 0.25, 0.58]]) { c.moveTo(X + u * q + w * q, -7 - e * 12 + v * q); c.arc(X + u * q, -7 - e * 12 + v * q, w * q, 0, Math.PI * 2); } c.fillStyle = "#f3d3b0"; c.fill(); } }
        // the two lights drift out of the empty pot
        for (const [x, q] of [[-122, 0], [-108, 1.7]]) { const h = clamp((t - 0.7) / 0.9, 0, 1), y = -84 - 22 * easeOut(h) + Math.sin(now * 2.4 + q) * 4, u = x + Math.sin(now * 1.7 + q) * 5; c.globalAlpha = this.alpha * 0.35 * Math.min(1, h * 5); dot(this, c, u, y, 6.4, "#ffb03a"); c.globalAlpha = this.alpha * Math.min(1, h * 5); dot(this, c, u, y, 3, "#fff0a0"); }
        c.globalAlpha = this.alpha;
      }
    }
    c.restore();
    const e = (t - PACE.impact / 1000 + 0.02) / 0.26;
    if (this.state === "attack" && e > 0 && e < 1 && !still) landed(this, c, S, () => {
      const g = easeOut(e);
      if (e < 0.8) for (let i = 0; i < 7; i++) { const q = -2.7 + i * 0.75, k = i % 2 ? 1 : 0.72; this.at(c, 130, -92, q, () => this.shape(c, [[20 + 14 * g, -4 * (1 - e)], [(28 + 24 * g) * k + 10, 0], [20 + 14 * g, 4 * (1 - e)]], "#fff0a0", 2.8)); }
      for (const [x, y, s] of [[70, -230, 5], [-40, -210, 4.4], [130, -120, 5.4], [20, -280, 4]]) { const u = 0.05 + e * 0.24; chunk(this, c, 128 + x * u, -94 + y * u + 560 * u * u, u * 14, s); }
    });
  },
});
}
