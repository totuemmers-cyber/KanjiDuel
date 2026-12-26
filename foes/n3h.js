/* ============================================================
   Kanji Duel — more N3 enemies: Zashiki-warashi, Kōmori
   draw is called with the Fighter as `this`; its brushes are in fighter.js.
   ============================================================ */
"use strict";
{
const TAU = Math.PI * 2, HALF = Math.PI / 2;
const lerp = (a, b, e) => a + (b - a) * e;
const mid = (a, b, e = 0.5) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fillStyle = col; c.fill(); } };
const oval = (f, c, x, y, rx, ry, col) => { if (f.mode === "ink") { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill(); } };
const cross = (f, c, x, y, s, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], INK, w); f.line(c, [[x + s, y - s], [x - s, y + s]], INK, w); };
/* in defeat these two do not topple over like a board: draw in the ground's frame */
const upright = (f, c, r, draw) => { c.save(); if (f.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift); } draw(); c.restore(); };
/* star of short strokes where a blow lands */
const smack = (f, c, x, y, r0, k, col) => {
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9 + 0.2, u = Math.cos(a), v = Math.sin(a), p = r0 + k * 14, q = p + (i % 2 ? 11 : 20) * (1 - k);
    f.line(c, [[x + u * p, y + v * p], [x + u * q, y + v * q]], INK, 7.5); f.line(c, [[x + u * p, y + v * p], [x + u * q, y + v * q]], col, 4);
  }
};

/* ===== Zashiki-warashi: the child does nothing at all, its toys do everything ===== */
/* mat: where the child stands · toys: temari (w, size big), top (o), kendama (k), windmill (m) · sit: 0 standing, 1 asleep on its knees */
const doll = (mat, lean, head, ball, top, ken, mill, o = {}) => ({ ...pose(mat[0], mat[1], lean, head, ball[0], ball[1], ball[2] || 0, 44, 0, -44, 0, top[0], top[1]),
  big: 1, oa: top[2] || 0, kx: ken[0], ky: ken[1], ka: ken[2] || 0, mx: mill[0], my: mill[1], ma: mill[2] || 0, sit: 0, sway: 0, ...o });
const temari = (f, c, x, y, a, rad, sx = 1) => f.at(c, x, y, 0, () => {
  c.scale(rad / 16 * sx, rad / 16 / sx);
  f.ball(c, 0, 0, 16, "#1fa39b", 4 * 16 / rad);
  f.at(c, 0, 0, a, () => {
    if (f.mode === "ink") { c.lineWidth = 1.5; c.strokeStyle = "#ffd45a"; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, 0, 14.6, 5.5, i * Math.PI / 4, 0, TAU); c.stroke(); } }
    for (let i = 0; i < 8; i++) f.at(c, 0, 0, i * Math.PI / 4, () => f.flat(c, [[0, 0], [-3.6, -6], [0, -12], [3.6, -6]], i % 2 ? "#fff4dc" : "#ff4f7b"));
    dot(f, c, 0, 0, 2.6, "#ffd45a");
  });
  if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.34; f.flat(c, [[-13.6, 6], [0, 13, 13.8, -4], [15, 14, 0, 14.6], [-9, 14, -13.6, 6]], "#1a0d30"); c.globalAlpha = f.alpha; }
  f.line(c, [[-10, -8], [-7, -12, -2, -13]], "#ffffff", 2.2);
});
const spinTop = (f, c, x, y, a, spin, s = 1) => f.at(c, x, y, a, () => {
  c.scale(s, s);
  f.shape(c, [[-2.6, -22], [2.6, -22], [2.6, -8], [-2.6, -8]], "#e8c37a", 3.2);
  f.shape(c, [[-2, 9], [2, 9], [0.8, 19], [-0.8, 19]], "#c9cfe0", 3);
  f.shape(c, [[-20, -4], [-14, -13, 0, -13], [14, -13, 20, -4], [16, 5, 5, 11], [0, 13, -5, 11], [-16, 5, -20, -4]], "#ff8a2a", 3.8);
  f.flat(c, [[-19, -4], [0, 4, 19, -4], [16, 3, 11, 6.6], [0, 12, -11, 6.6], [-16, 3, -19, -4]], "#2f4fb0");
  f.line(c, [[-15, 2.5], [0, 10, 15, 2.5]], "#ffd45a", 2.4);
  oval(f, c, 0, -7, 11, 3.6, "#ffd45a"); oval(f, c, 0, -7.4, 5.5, 1.9, "#e5304f");
  if (spin !== null) for (const k of [0, 1]) { const u = Math.sin(spin + k * 2.4) * 12; f.line(c, [[u - 4, -1.4 + k * 4], [u, 0 + k * 4, u + 4, -1.4 + k * 4]], "#ffffff", 1.8); }
});
const kendama = (f, c, x, y, a, ball) => f.at(c, x, y, a, () => {
  f.line(c, [[0, 2], [ball[0] * 0.3, ball[1] + 12, ball[0], ball[1]]], "#fff4dc", 1.8);
  f.shape(c, [[-3, -14], [0, -21], [3, -14], [4, 14], [7, 20], [-7, 20], [-4, 14]], "#e0b064", 3.4);
  f.shape(c, [[-14, -10], [-8, -5, 8, -5], [14, -10], [14, 4], [8, 0, -8, 0], [-14, 4]], "#f3cf8c", 3.4);
  f.ball(c, ball[0], ball[1], 9.5, "#e5304f", 3.6); f.line(c, [[ball[0] - 5, ball[1] - 3], [ball[0] - 3, ball[1] - 6, ball[0], ball[1] - 6]], "#ffc3cf", 2); dot(f, c, ball[0] + 2, ball[1] + 2.5, 2, INK);
});
const windmill = (f, c, x, y, a, turn) => f.at(c, x, y, a, () => {
  f.shape(c, [[-1.8, 0], [1.8, 0], [1.8, 42], [-1.8, 42]], "#e8c37a", 3);
  for (let i = 0; i < 4; i++) f.at(c, 0, 0, turn + i * HALF, () => {
    const col = i % 2 ? "#ffd45a" : "#7fd8ff";
    f.shape(c, [[0, 0], [-1, -20], [13, -22, 17, -10], [10, -8, 0, 0]], col, 3.2);
    f.flat(c, [[0, 0], [-0.4, -18], [5, -11, 0, 0]], hexTint(col, -0.38));
  });
  f.ball(c, 0, 0, 3.2, "#e5304f", 2.4);
});
defineFoe({
  id: "zashiki", level: "n3", temper: "quick", name: "座敷", sub: "ZASHIKI-WARASHI · HOUSE SPIRIT", call: "IT", size: 1.08,
  intro: "A house where it lives has good luck. It is out tonight, with all its toys, and would like to play readings. It has never once lost.",
  colors: { foe: "#ff4f7b", deep: "#7a1636", glow: "#ffd9a0", slab: "#7d1a3a", under: "#160d1c", name: "#fff6e4" },
  palette: { robe: "#e0284f", trim: "#ffce4f", skin: "#fff0e2", helm: "#231b3d", crest: "#ffce4f", cloth: "#ff4f7b" },
  crest: [
    { fill: "#e0284f", stroke: "#140d1c", "stroke-width": "4", d: "M8 104Q14 78 38 74H62Q86 78 92 104Z" },
    { fill: "#fff6e4", stroke: "#140d1c", "stroke-width": "3", d: "M36 72 52 94 68 72 60 68H44Z" },
    { fill: "#231b3d", stroke: "#140d1c", "stroke-width": "4", d: "M6 74Q-2 34 12 12 26-10 50-10 74-10 88 12 102 34 94 74Q84 80 72 76H28Q16 80 6 74Z" },
    { fill: "#fff0e2", stroke: "#140d1c", "stroke-width": "3", d: "M20 26H82Q86 50 80 62 70 82 52 82 34 82 24 62 18 48 20 26Z" },
    { fill: "#ff7d92", d: "M22 58A9 8 0 0 1 40 58 9 8 0 0 1 22 58ZM66 58A8 8 0 0 1 82 57 8 8 0 0 1 66 58Z" },
    { fill: "#140d1c", d: "M31 46A6.5 10 0 0 1 44 46 6.5 10 0 0 1 31 46ZM63 46A5.5 9.4 0 0 1 74 46 5.5 9.4 0 0 1 63 46Z" },
    { fill: "#ffffff", d: "M34 41A2.4 2.8 0 0 1 39 41 2.4 2.8 0 0 1 34 41ZM65 41A2 2.6 0 0 1 69 41 2 2.6 0 0 1 65 41Z" },
    { fill: "#d61f45", d: "M46 68Q50 64 54 66 58 64 61 68 54 76 46 68Z" },
    { fill: "#231b3d", stroke: "#140d1c", "stroke-width": "3", d: "M14 34Q14 4 50 0 86 4 88 33Q52 26 14 34Z" },
    { fill: "#6d6ac0", d: "M20 16Q34 2 58 4 78 6 84 18 70 10 52 11 32 10 20 16Z" },
  ],
  build: { leg: [10, 10], arm: [10, 10], spine: 10, neck: 10, chains: [], gap: 138, size: 1, hop: 12 },
  poses: {
    idle:   doll([-4, -34], 0, 0, [66, -70], [-66, -126], [70, -136, 0.3], [-66, -66, -0.35]),
    coil:   doll([-22, -44], -0.12, 0.06, [-56, -166, -3], [-92, -108, -0.5], [48, -150, -0.4], [-82, -62, -0.8], { big: 1.9, sway: -0.5 }),
    dash:   doll([-8, -48], 0.1, 0.02, [66, -172, 1], [-70, -140, 0.6], [30, -196, 1], [-74, -80, -0.2], { big: 2.4, sway: -1 }),
    strike: doll([-14, -36], 0.08, 0, [92, -84, 4], [-52, -146, 0.9], [36, -166, 1.5], [-70, -72, 0.4], { big: 2.4, sway: -0.8 }),
    follow: doll([-14, -34], 0.05, 0, [84, -92, 4.8], [-54, -140, 0.6], [38, -160, 1.2], [-70, -68, 0.2], { big: 2.2, sway: -0.4 }),
    hit:    doll([-14, -40], -0.34, -0.16, [66, -120, -2], [-96, -112, -1.2], [40, -176, -0.9], [-92, -52, -1.3], { sway: 0.9 }),
    win:    doll([-4, -46], 0, 0.16, [54, -150, 1], [-58, -164, 0.2], [66, -92, 0.2], [-68, -84, -0.3], { big: 1.1 }),
    fall:   doll([-62, -9], 0, 0.3, [54, -13.6, 2], [-116, -31, 1.75], [14, -14, 1.6], [-158, -21, -1.3], { sit: 1, big: 0.85, fx: 14, bx: -6 }),
  },
  draw(c, S) {
    const { r, P } = S, still = calm(), now = still ? 0 : this.clock, holds = this.holds(), live = holds ? 1 : 0, red = P.robe, dark = hexTint(red, -0.42), gold = P.trim, hair = P.helm;
    const hurt = this.state === "hit" || (!holds && this.t < 0.5), bob = (p, k = 4) => Math.sin(now * 1.9 + p) * k * live, atk = this.state === "attack" && !still;
    upright(this, c, r, () => {
      const top = () => spinTop(this, c, r.ox + bob(1, 5), r.oy + bob(2.2, 4), r.oa + Math.sin(now * 3.1) * 0.16 * live, holds ? now * 17 : null);
      const mill = () => windmill(this, c, r.mx + bob(4, 3), r.my + bob(0.4), r.ma + Math.sin(now * 1.3) * 0.12 * live, holds ? now * (atk ? 16 : 3.2) : 0.4);
      const ken = () => { const s = now * 2.4; kendama(this, c, r.kx + bob(3, 4), r.ky + bob(5), r.ka + Math.sin(now * 1.6) * 0.2 * live, holds ? [Math.sin(s) * 17, 2 + Math.cos(s) * -24] : [4, -24]); };
      if (holds) { top(); mill(); }
      const rad = 16 * r.big, bx = r.wx + bob(2.6, 4), by = r.wy + bob(0.2, 6), hitK = atk ? clamp((this.t - 0.2) / 0.03, 0, 1) * (1 - clamp((this.t - 0.26) / 0.1, 0, 1)) : 0;
      const ball = () => temari(this, c, bx, by, r.wa + now * 0.7 * live, rad, 1 - hitK * 0.14), behind = atk && this.t < 0.185;
      if (atk && this.t > 0.12 && this.t < 0.32) {                       // threads streaming after the temari
        const n = 20, long = 0.1 * (1 - clamp((this.t - 0.24) / 0.08, 0, 1)), past = Array.from({ length: n + 1 }, (_, i) => { const q = this.rig(Math.max(0.09, this.t - i * long / n)); return [q.wx + this.offset(q) - this.offset(r), q.wy + q.lift - r.lift]; });
        for (let k = 0; k < 14; k++) for (let i = 1; i < n; i++) past[i] = [0, 1].map((m) => (past[i - 1][m] + past[i][m] * 2 + past[i + 1][m]) / 4);
        for (const [a, b, col] of [[-0.86, -0.42, "#ff4f7b"], [-0.24, 0.24, "#ffd45a"], [0.42, 0.86, "#1fa39b"]]) {
          const side = (k) => past.map((p, i) => { const g = past[Math.max(0, i - 1)], h = past[Math.min(n, i + 1)], d = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1, m = (a + b) / 2, w = rad * (m * (1 - 0.6 * i / n) + (k - m) * (1 - i / n)); return [p[0] - (h[1] - g[1]) / d * w, p[1] + (h[0] - g[0]) / d * w]; });
          this.flat(c, [...side(a), ...side(b).reverse()], col);
        }
      }
      if (behind) ball();
      // the flying mat
      this.at(c, r.hx, r.hy + bob(0, 2.2), r.torso, () => {
        c.scale(1.12, 1.12);
        this.shape(c, [[-46, -13], [58, -13], [58, -6], [48, 9], [-56, 9], [-56, 2]], "#8c7a35", 4.2);
        this.flat(c, [[-46, -13], [58, -13], [48, 2], [-56, 2]], "#d5d17c");
        for (let i = 0; i < 9; i++) this.line(c, [[-37 + i * 11, -10], [-43.6 + i * 11, -1]], "#a9a653", 1.3);
        for (const [x, y, w] of [[-46, -13, 3], [-54, 2, -3.4]]) { this.flat(c, [[x, y], [x + 104 - (w < 0 ? 2 : 0), y], [x + 102, y + w], [x - 2, y + w]], "#22306b"); for (let i = 0; i < 8; i++) dot(this, c, x + 6 + i * 13, y + w / 2, 1.2, gold); }
        this.line(c, [[-55, 2], [48, 2], [57, -12]], INK, 1.8); this.line(c, [[48, 2], [48, 8]], INK, 1.8);
        this.line(c, [[-52, 5.6], [44, 5.6]], "#5d4f1f", 1.4);
        // the child
        const H = lerp(58, 40, r.sit), hw = lerp(23, 35, r.sit), sw = r.sway * 7 + Math.sin(now * 1.7) * 1.2 * live, y0 = -5;
        if (r.sit < 0.6) for (const [x, k] of [[8, 0.9], [-8, 1]]) { this.shape(c, [[x - 6, y0 - 7], [x + 6, y0 - 7], [x + 9 * k, y0], [x - 7, y0]], "#fffaf0", 3); this.line(c, [[x - 7, y0 + 0.4], [x + 9, y0 + 0.4]], "#8a1f22", 3.2); this.line(c, [[x - 1, y0 - 1], [x + 3, y0 - 6]], "#e5304f", 2); }
        // bow at the back
        this.at(c, -15, y0 - H + 22, -0.1, () => {
          this.shape(c, [[2, 2], [-6, 18 - sw * 0.4, -20 + sw * 0.6, 27 - r.sit * 12], [-10, 30 - r.sit * 12, -5 + sw * 0.6, 29 - r.sit * 12], [4, 16, 8, 4]], hexTint(gold, -0.3), 3.4);
          this.shape(c, [[0, 0], [-20, -20, -27, -10], [-30, 4, -22, 9], [-10, 8, 0, 0]], this.cel(0, -14, 0, 10, gold, hexTint(gold, -0.32), 0.55), 3.6);
          this.line(c, [[-4, -1], [-14, -5, -21, -4]], "#a8641a", 1.8);
        });
        const motif = (x, y, s) => { dot(this, c, x, y, s, gold); if (this.mode !== "ink") return; for (let i = 0; i < 4; i++) { const a = i * HALF + x; dot(this, c, x + Math.cos(a) * s * 0.46, y + Math.sin(a) * s * 0.46, s * 0.33, i % 2 ? "#ffffff" : "#1fa39b"); } dot(this, c, x, y, s * 0.24, red); };
        const sleeve = (k, col) => {                                     // hangs straight down: nothing here lifts a finger
          const x = -12 * k, s = sw * 0.8, w = Math.abs(k);
          this.shape(c, [[x + 3 * k, y0 - H + 1], [x - 8 * k, y0 - H, x - 10 * k, y0 - H + 7], [x - 17 * k + s, y0 - H + 41 - r.sit * 8], [x - 13 * k + s, y0 - H + 45 - r.sit * 8, x - 2 * k + s, y0 - H + 45 - r.sit * 8], [x + 1 * k, y0 - H + 18]], col, 3.8);
          this.line(c, [[x - 16 * k + s, y0 - H + 38 - r.sit * 8], [x - 11 * k + s, y0 - H + 42 - r.sit * 8, x - 2 * k + s, y0 - H + 42 - r.sit * 8]], gold, 2.4);
          motif(x - 8.5 * k + s * 0.7, y0 - H + 30 - r.sit * 5, 5.2 * w);
        };
        sleeve(-0.86, dark);
        // kimono
        this.shape(c, [[-13, y0 - H], [14, y0 - H], [18, y0 - H * 0.55, hw - 1, y0 - 7], [hw * 0.4, y0 - 2, -hw * 0.3, y0 - 3], [-hw * 0.8, y0 - 3, -hw, y0 - 6], [-18, y0 - H * 0.55, -13, y0 - H]], red, 4);
        this.flat(c, [[-12, y0 - H], [-3, y0 - H], [-11, y0 - H * 0.5, -hw * 0.45, y0 - 4], [-hw * 0.8, y0 - 4, -hw + 1.6, y0 - 7], [-17, y0 - H * 0.55, -12, y0 - H]], dark);
        this.line(c, [[6, y0 - H + 30], [hw * 0.36, y0 - 16, hw * 0.3, y0 - 4]], hexTint(red, -0.6), 2);
        this.line(c, [[-hw + 3, y0 - 9], [0, y0 - 4.4, hw - 3, y0 - 10]], gold, 2.4);
        if (r.sit > 0.5) this.line(c, [[4, y0 - 10], [16, y0 - 18, 28, y0 - 10]], hexTint(red, -0.6), 2);
        motif(-hw * 0.1, y0 - 15 + r.sit * 2, 6.4 - r.sit * 2); motif(hw * 0.68, y0 - 14, 4.6); if (r.sit < 0.5) motif(-hw * 0.62, y0 - 20, 4.4);
        // collar and sash
        this.flat(c, [[-6, y0 - H - 1], [3, y0 - H + 13], [12, y0 - H - 1]], "#1fa39b"); this.flat(c, [[-3, y0 - H - 1], [3.4, y0 - H + 9], [10, y0 - H - 1]], "#fff0e2");
        this.line(c, [[-7, y0 - H], [5, y0 - H + 16]], "#fffaf0", 3); this.line(c, [[13, y0 - H], [3, y0 - H + 14]], "#fffaf0", 3);
        this.shape(c, [[-16, y0 - H + 15], [0, y0 - H + 18, 17, y0 - H + 14], [18.6, y0 - H + 31], [0, y0 - H + 35, -17.4, y0 - H + 32]], gold, 3.6);
        this.flat(c, [[-15, y0 - H + 16], [-6, y0 - H + 18], [-6, y0 - H + 32], [-16, y0 - H + 31]], hexTint(gold, -0.32));
        this.line(c, [[-16, y0 - H + 23.4], [0, y0 - H + 26.4, 18, y0 - H + 22.6]], "#1fa39b", 4); dot(this, c, 4, y0 - H + 25, 3.4, "#fffaf0"); dot(this, c, 4, y0 - H + 25, 1.6, red);
        sleeve(1, red);
        // head: seen three-quarters, the far eye nearer the edge
        this.at(c, 1 + r.sit * 5, y0 - H - 19 + r.sit * 5, r.head + bob(0.8, 0.02), () => {
          const d = r.sway * 4;
          this.shape(c, [[-28 - d * 0.6, 24], [-38, -4, -27, -21], [-17, -36, 2, -36], [20, -36, 27, -20], [34, -4, 27 - d * 0.5, 23], [0, 28, -28 - d * 0.6, 24]], hair, 4.2);
          this.shape(c, [[-18, -12], [25, -12], [27, 4, 22, 11], [15, 22, 4, 22], [-10, 22, -17, 10], [-20, 0, -18, -12]], P.skin, 2.8);
          this.flat(c, [[-18, -10], [-9, -10], [-13, 12, 0, 21.4], [-11, 20, -16.6, 9]], "#e5bfc4");
          oval(this, c, -10, 11, 5.4, 4.2, "#ff7d92"); oval(this, c, 19, 10.6, 4, 3.8, "#ff7d92");
          const shut = !holds || (this.state === "idle" && !still && now % 4.3 < 0.12), smile = this.state === "win";
          if (hurt) { this.line(c, [[-10, -1], [-1, 3], [-10, 7]], INK, 3); this.line(c, [[19, -1], [12, 3], [19, 7]], INK, 3); }
          else if (shut) { this.line(c, [[-10, 3], [-5, 7.4, 0, 3.4]], INK, 2.8); this.line(c, [[11, 3.4], [15, 7, 19, 3]], INK, 2.8); if (!holds) for (const [x, u] of [[-9, -2], [-5, 0], [12, 0], [17, 2]]) this.line(c, [[x, 5.4], [x + u, 8.6]], INK, 1.6); }
          else {
            for (const [x, w] of [[-5, 4.6], [15, 3.7]]) {
              oval(this, c, x, 4.4, w, 6.4, INK);
              if (atk) { oval(this, c, x, 5, w * 0.62, 4.2, "#ff4f7b"); oval(this, c, x, 5, w * 0.25, 2.9, INK); } else { oval(this, c, x, 7.6, w * 0.55, 1.8, "#7a2140"); oval(this, c, x - 1.2, 1.8, 1.4, 1.8, "#ffffff"); }
              this.line(c, [[x - w - 1.6, 2.6], [x - w * 0.6, -3.4, x, -3], [x + w * 0.6, -3.4, x + w + 1.6, 2.6]], INK, 2);
            }
          }
          this.line(c, [[7, 8.4], [8.8, 9.6, 7, 10.4]], "#c98a86", 1.6);
          if (hurt) oval(this, c, 5.4, 16, 3, 2.6, "#a3142f");
          else if (smile) { this.line(c, [[-2, 13.4], [6, 20, 13, 13]], "#b3122f", 2.4); dot(this, c, 6, 16.4, 1.7, "#e5304f"); }
          else this.flat(c, [[2, 15], [4, 13.2, 5.8, 14.3], [7.4, 13.2, 9.4, 15], [5.8, 18.6, 2, 15]], "#d61f45");
          // fringe and side locks, cut with a ruler
          this.shape(c, [[-29, 2], [-31, -31, 2, -33], [32, -31, 29.4, 0], [26, -2], [25.6, -7], [4, -11, -17, -5.4], [-18.4, 18 + r.sit * 2], [-28, 19]], hair, 2.6);
          this.line(c, [[24.6, -7], [26.6, 6, 23.6, 17]], hair, 4.4);
          this.flat(c, [[-24, -14], [-16, -27, 2, -27.6], [19, -27, 25.4, -14], [16, -21, 2, -21], [-14, -21, -24, -14]], "#5d5aa8"); this.flat(c, [[-13, -21], [-10, -28], [-7, -28], [-10, -20]], hair); this.flat(c, [[15, -20], [12, -28], [15, -27], [18, -18]], hair);
          for (const x of [-8, 3, 14]) this.line(c, [[x, -8.6], [x + (3 - x) * 0.1, -15]], "#3d3563", 1.6);
          if (!holds) { this.shape(c, [[-4, -33], [-12, -43, -5, -46], [-3, -40, 1, -34]], hair, 2.6);      // a hair out of place, and a bubble at the nose
            const b = 5.4 + (still ? 0 : Math.sin(this.clock * 2) * 1.6); if (this.t > 0.7) { this.ball(c, 9 + b, 12, b, "#bfe9ff", 2.2); dot(this, c, 7.4 + b, 10, 1.5, "#ffffff"); } }
        });
      });
      ken();
      if (!holds) { top(); mill(); }
      // the temari swells behind the child and comes down on you
      if (!holds && this.t > 0.66) { const e = clamp((this.t - 0.66) / 0.25, 0, 1), th = [[bx + 4, -1.6], [bx - 12, 3, bx - 14 - 10 * e, -1], [bx - 20 - 14 * e, -7, bx - 20 - 32 * e, -1]]; this.line(c, th, INK, 5); this.line(c, th, "#ff4f7b", 2.6); }
      if (!behind) ball();
      const k = (this.t - PACE.impact / 1000 + 0.02) / 0.22;
      if (atk && k > 0 && k < 1) smack(this, c, bx + 6, by, rad * 1.22, k, "#fff4dc");
    });
  },
});

/* ===== Kōmori: a gentleman thief; in Japan a western umbrella is called a bat ===== */
/* n, f = near wing (at his back) and far wing (towards you): wrist x,y, direction of the first finger, spread between fingers, length */
const bat = (hip, torso, head, n, f, feet, o = {}) => ({ ...pose(hip[0], hip[1], torso, head, n[0], n[1], n[2], feet[0], feet[1], feet[2], feet[3], f[0], f[1]),
  ns: n[3], nl: n[4], fa: f[2], fs: f[3], fl: f[4], peek: 0, even: 0, kick: 0, ...o });
defineFoe({
  id: "komori", level: "n3", temper: "quick", name: "蝙蝠", sub: "KŌMORI · THE BAT THIEF", call: "HIM", size: 1.1,
  intro: "He only steals by moonlight, and only the best: pearls, gold, and the one stroke you were not sure about. He signs for it, too.",
  colors: { foe: "#b06bff", deep: "#43207a", glow: "#ffc0a8", slab: "#412070", under: "#120c20", name: "#fff6e4" },
  palette: { robe: "#6a3fa8", trim: "#ff8a6e", skin: "#8d62cc", helm: "#24407e", crest: "#ffd45a", cloth: "#ff7d66" },
  crest: [
    { fill: "#6a3fa8", stroke: "#140d1c", "stroke-width": "4", d: "M20 40Q-4 10 4-18 30-14 44 14ZM80 40Q104 10 96-18 70-14 56 14Z" },
    { fill: "#ff8a6e", d: "M22 26Q8 8 10-9 26-4 35 14ZM78 26Q92 8 90-9 74-4 65 14Z" },
    { fill: "#24407e", stroke: "#140d1c", "stroke-width": "4", d: "M12 62Q6 30 24 16 36 4 50 4 64 4 76 16 94 30 88 62 82 84 50 92 18 84 12 62Z" },
    { fill: "#f4f1ff", d: "M27 17A4 4 0 0 1 35 17 4 4 0 0 1 27 17ZM46 11A4 4 0 0 1 54 11 4 4 0 0 1 46 11ZM65 17A4 4 0 0 1 73 17 4 4 0 0 1 65 17ZM13 38A4 4 0 0 1 21 38 4 4 0 0 1 13 38ZM79 38A4 4 0 0 1 87 38 4 4 0 0 1 79 38ZM14 58A4 4 0 0 1 22 58 4 4 0 0 1 14 58ZM78 58A4 4 0 0 1 86 58 4 4 0 0 1 78 58Z" },
    { fill: "#a67be0", stroke: "#140d1c", "stroke-width": "3", d: "M50 32Q58 22 70 27 82 38 76 58 68 80 50 81 32 80 24 58 18 38 30 27 42 22 50 32Z" },
    { fill: "#ffe25a", stroke: "#140d1c", "stroke-width": "3", d: "M26 41 46 48Q46 59 36 58 26 55 26 41ZM74 41 54 48Q54 59 64 58 74 55 74 41Z" },
    { fill: "#140d1c", d: "M37 45H42V56H37ZM58 45H63V56H58Z" },
    { fill: "#ff8a6e", stroke: "#140d1c", "stroke-width": "2.4", d: "M43 60Q50 54 57 60 56 67 50 67 44 67 43 60Z" },
    { fill: "#3a1230", stroke: "#140d1c", "stroke-width": "2", d: "M34 69Q50 76 68 67 62 79 50 79 40 79 34 69Z" },
    { fill: "#ffffff", d: "M57 71 65 69 62 78Z" },
    { fill: "#24407e", stroke: "#140d1c", "stroke-width": "3", d: "M44 86 24 98 40 101 50 91 60 101 76 98 56 86Z" },
  ],
  build: { leg: [15, 15], arm: [36, 38], spine: 36, neck: 20, chains: [[0.1, -12, 6, 8, 0.8]], gap: 117, size: 1, hop: 34 },
  poses: {
    idle:   bat([-4, -34], 0.04, 0.02, [20, -64, 1.6, 0.34, 0.68], [36, -62, 1.45, 0.26, 0.65], [12, 0, -14, 0], { even: 1 }),
    coil:   bat([-14, -28], 0.22, -0.1, [18, -56, 1.66, 0.34, 0.6], [34, -54, 1.45, 0.26, 0.56], [6, 0, -26, 0], { peek: 1, even: 1 }),
    dash:   bat([-4, -78], 0.5, -0.4, [-60, -146, 3.53, -0.62, 1.05], [56, -152, -0.5, 0.6, 1.0], [-20, -44, -38, -52]),
    strike: bat([-10, -52], 0.72, -0.62, [-72, -118, 3.33, -0.5, 1.1], [76, -92, 1.0, 0.42, 0.86], [-34, -16, -54, -24]),
    follow: bat([-8, -48], 0.66, -0.6, [-70, -108, 3.2, -0.46, 1.08], [72, -72, 1.3, 0.38, 0.72], [-22, -6, -48, -14]),
    hit:    bat([-14, -40], -0.42, -0.2, [-66, -76, 3.4, -0.55, 0.8], [38, -118, -0.7, 0.6, 0.7], [18, -6, -20, 0]),
    win:    bat([-4, -36], -0.05, -0.04, [-60, -106, 3.6, -0.6, 0.82], [58, -108, -0.45, 0.6, 0.82], [14, 0, -14, 0]),
    fall:   bat([5, -30], 0.05, 0.02, [32, -58, 1.75, 0.42, 0.62], [40, -78, 1.42, 0.34, 0.86], [10, -8, 0, 8], { even: 0.8, kick: 34 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, still = calm(), now = still ? 0 : this.clock, holds = this.holds(), atk = this.state === "attack", idle = this.state === "idle", hurt = this.state === "hit" || !holds;
    const fur = P.robe, dark = hexTint(fur, -0.4), light = P.skin, coral = P.trim, deep = "#b5385f", bone = "#a67be0";
    const down = holds ? 0 : clamp(-r.tilt / 1.45, 0, 1), ct = Math.cos(r.tilt), st = Math.sin(r.tilt);
    const floor = (p) => { if (!down) return p; const x = p[0] * ct - p[1] * st, y = Math.min(p[0] * st + p[1] * ct + r.lift, -3) - r.lift; return [x * ct + y * st, -x * st + y * ct]; };     // no wing below the ground
    // now and then he hides his nose behind the wing
    const peek = idle && !still ? Math.pow(Math.max(0, Math.sin(now * 0.9 + 0.4)), 6) : r.peek, flap = holds && !idle && !atk && !still ? Math.sin(now * 5) * 0.05 : 0;
    /* one wing: shoulder, wrist, three long fingers, back to the hip. Which side shows follows from which way round the outline runs. */
    const wing = (k, w, a, spread, len) => {
      const sh = spine(k * 11, B.spine - 5), l = B.arm[0] + B.arm[1] - 1, d = Math.hypot(w[0] - sh[0], w[1] - sh[1]), wr = d > l ? mid(sh, w, l / d) : w;
      const el = joint(sh[0], sh[1], wr[0], wr[1], B.arm[0], B.arm[1], k), root = spine(k * lerp(10, 20, r.even), -4 + r.even * 8);
      const tips = [94, lerp(86, 94, r.even), lerp(74, 98, r.even)].map((n, i) => floor([wr[0] + Math.cos(a + spread * i + flap * i) * n * len, wr[1] + Math.sin(a + spread * i + flap * i) * n * len]));
      const P5 = [sh, wr, ...tips, root]; let area = 0; P5.forEach((p, i) => { const q = P5[(i + 1) % P5.length]; area += p[0] * q[1] - q[0] * p[1]; });
      return { k, sh, el, wr, tips, root, a, lining: area * k > 0 };
    };
    const near = wing(-1, [r.wx, r.wy - peek * 9], r.wa, r.ns, r.nl), far = wing(1, [r.ox, r.oy - peek * 7], r.fa, r.fs, r.fl);
    const claw = (g, col) => {                                           // the thumb: a hook at the wrist
      const a = Math.atan2(g.wr[1] - g.el[1], g.wr[0] - g.el[0]), lead = atk && g === far ? clamp((this.t - 0.08) / 0.09, 0, 1) * (1 - clamp((this.t - 0.5) / 0.2, 0, 1)) : 0, big = 1 + lead * 0.6;
      this.at(c, g.wr[0], g.wr[1], lerp(g.lining ? a : -0.15, 0.05 + r.torso * 0.3, lead), () => { c.scale(big, g.k * big * (g.lining ? 1 : -1)); this.shape(c, [[-3, -5], [8, -11, 20, -1], [10, -4, 4, 4]], "#fff1cf", 3.2 / big); });
      this.ball(c, g.wr[0], g.wr[1], 5, col, 3.2);
    };
    const drawWing = (g) => {
      const { sh, wr, tips, root, lining } = g, ends = [...tips, root], pull = (i) => { const m = mid(ends[i], ends[i + 1]); return mid(m, i === 2 ? mid(wr, sh) : wr, i === 2 ? 0.3 : 0.34); };
      const lead = mid(mid(sh, wr), g.el, lining ? 0.12 : 0), base = lining ? (g === far ? hexTint(deep, -0.12) : deep) : fur;
      this.shape(c, [sh, [...lead, ...wr], tips[0], ...[0, 1, 2].map((i) => [...pull(i), ...ends[i + 1]])], base, 4.2);
      // lit from below: the outer half of every panel, with a hard edge
      const at = (i, e) => (i < 3 ? mid(wr, tips[i], e) : mid(sh, root, e)), lit = lining ? coral : hexTint(fur, 0.16);
      for (let i = 0; i < 3; i++) { const p = at(i, 0.5), q = at(i + 1, i === 2 ? 0.75 : 0.5), m = mid(mid(p, q), pull(i), 0.45); this.flat(c, [p, ends[i], [...pull(i), ...ends[i + 1]], q, [...m, ...p]], lit); }
      if (lining) for (let i = 0; i < 3; i++) { const u = mid(at(i, 0.62), at(i + 1, 0.62), 0.5), v = mid(at(i, 0.36), at(i + 1, 0.4), 0.42); this.line(c, [v, u], "#d95a68", 1.6); this.line(c, [u, mid(at(i, 0.8), u, 0.5)], "#d95a68", 1.4); }
      // finger bones
      tips.forEach((t, i) => {
        const m = mid(wr, t, 0.52), n = [-(t[1] - wr[1]) * 0.05 * g.k, (t[0] - wr[0]) * 0.05 * g.k], b = [m[0] - n[0] * 2, m[1] - n[1] * 2];
        this.line(c, [wr, [...b, ...t]], INK, 5.2); this.line(c, [wr, [...b, ...t]], bone, 2.4); dot(this, c, (wr[0] + 2 * b[0] + t[0]) / 4, (wr[1] + 2 * b[1] + t[1]) / 4, 2.9, bone);
      });
      if (lining) { this.limb(c, g.el, wr, 5.4, 4, g === far ? dark : fur); this.limb(c, sh, g.el, 8, 5.6, g === far ? dark : fur); }
      else { this.line(c, [sh, [...lead, ...wr]], INK, 8); this.line(c, [sh, [...lead, ...wr]], light, 4.4); }
      claw(g, lining ? bone : light);
    };
    const loot = (x, y, s) => this.at(c, x, y, 0, () => {                // the thief's green wrapping cloth with its tendrils
      c.scale(s, s);
      this.shape(c, [[14, -20], [6, -30], [0, -22], [-26, -20, -28, 2], [-28, 22, -4, 22], [18, 22, 20, 2], [20, -12, 14, -20]], this.cel(-14, -16, 6, 24, "#3fae6a", "#1f6b4c", 0.6), 4);
      for (const [a, b, k] of [[-14, -4, 1], [2, 8, -1], [-10, 13, -1], [5, -9, 1]]) this.at(c, a, b, 0, () => { c.scale(k, 1); this.line(c, [[-6, 4], [-7, -5, 0, -5], [5, -4, 3, 0], [1, 2, -1, -1]], "#dff5d8", 2); });
    });
    const legs = () => [[-1, r.bx + r.kick, r.by, dark], [1, r.fx + r.kick, r.fy, fur]].forEach(([k, x, y, col]) => {
      const h = [r.hx + k * 7, r.hy], kn = joint(h[0], h[1], x, y - 6, B.leg[0], B.leg[1], -1);
      this.limb(c, kn, [x, y - 6], 6, 4.4, col); this.limb(c, h, kn, 9, 6.4, col);
      this.at(c, x, y, y < -10 ? 0.9 : 0, () => { this.shape(c, [[-6, -8], [-7, 0], [12, 0], [11, -7, 2, -9]], light, 3.2); for (const i of [4, 8, 12]) this.shape(c, [[i - 2, -4], [i + 4, 0], [i - 2, 0]], "#fff1cf", 1.8); });
    });
    if (atk && !still) {
      const k = (this.t - PACE.impact / 1000 + 0.03) / 0.24;             // the crescent cut by the claw
      if (k > 0 && k < 1) {
        const x = far.wr[0] - 34, y = far.wr[1] + 4, out = [], inn = [], half = [];
        for (let i = 0; i <= 16; i++) { const e = i / 16, a = lerp(-2.1 + k * 1.5, 0.75, e), w = 15 * Math.sin(e * Math.PI) * (1 - k * 0.5), u = Math.cos(a), v = Math.sin(a); out.push([x + u * 62, y + v * 74]); inn.push([x + u * (62 - w), y + v * (74 - w)]); half.push([x + u * (62 - w * 0.45), y + v * (74 - w * 0.45)]); }
        this.flat(c, [...out, ...inn.reverse()], "#ff8a6e"); this.flat(c, [...out, ...half.reverse()], "#fff6e4");
      }
    }
    if (far.lining) drawWing(far);
    if (near.lining) drawWing(near);
    this.ribbon(c, S, 0, holds ? 8 : 6, holds ? 12 : 6, "#f4efe0", "#c9b6c9");
    const tied = holds || this.t < 0.3, back = spine(-24, 24), e = clamp((this.t - 0.3) / 0.42, 0, 1), q = e * e, from = [back[0] * ct - back[1] * st, back[0] * st + back[1] * ct + r.lift];
    if (tied) loot(...back, 1);
    else upright(this, c, r, () => this.at(c, lerp(from[0], 24, e), lerp(from[1], 0, q), 0, () => { this.shape(c, [[-30, 0], [-24, -10, -14, -7], [-6, -22, 6, -14], [14, -20, 20, -8], [30, -9, 34, 0]], this.cel(0, -18, 0, 0, "#3fae6a", "#1f6b4c", 0.55), 3.8); for (const x of [-12, 6, 20]) this.line(c, [[x - 5, -2], [x - 5, -9, x, -8], [x + 4, -6, x + 1, -4]], "#dff5d8", 1.8); }));
    legs();
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-16, -2], [-24, -20, -15, -38], [0, -46, 14, -38], [24, -20, 16, -1], [0, 8, -16, -2]], this.cel(-20, 0, 20, 0, dark, fur, 0.34), 4);
      this.flat(c, [[-4, -38], [6, -34, 13, -37], [19, -24, 13, -13], [9, -9], [6, -13], [2, -8], [-1, -14], [-6, -12], [-9, -24, -4, -38]], light);
      // the cord of the loot, and a sash that has seen better evenings
      this.line(c, [[-15, -34], [2, -22, 18, -14]], INK, 8); this.line(c, [[-15, -34], [2, -22, 18, -14]], "#3fae6a", 4.4);
      this.shape(c, [[-20, -13], [0, -6, 20, -13], [20, -3], [0, 5, -19, -3]], "#f4efe0", 3.4);
      for (const x of [-14, -7, 0, 7, 14]) this.line(c, [[x, -10 + (14 - Math.abs(x)) * 0.17], [x + 1, -1 + (14 - Math.abs(x)) * 0.17]], "#e0445c", 3);
    });
    // head, three-quarters towards you
    this.at(c, S.head[0], S.head[1], r.torso * 0.5 + r.head, () => {
      const tw = idle && !still && now % 3.7 < 0.22 ? Math.sin(now * 40) * 0.09 : 0, back = hurt ? 0.5 : atk ? 0.3 : 0;
      const ear = (x, y, a, k, col) => this.at(c, x, y, a, () => {
        c.scale(k, 1);
        this.shape(c, [[-13, 6], [-19, -22, -5, -48], [2, -40, 8, -32], [6, -28], [12, -26], [17, -10, 12, 6]], col, 4);
        this.flat(c, [[-7, 4], [-12, -18, -4, -38], [4, -30, 6, -16], [8, -6, 6, 4]], k < 1 ? deep : coral); this.line(c, [[-3, 0], [-6, -14, -3, -26]], deep, 2);
      });
      ear(16, -14, 0.42 - back * 1.4, 0.8, dark); ear(-15, -13, -0.34 - (holds ? back : 0.5 - 0.75 * down) + tw, 1, fur);
      // knot under the chin, cloth, face
      this.shape(c, [[2, 21], [-14, 24, -17, 34], [-8, 35, 3, 27], [8, 36, 17, 35], [18, 26, 7, 21]], P.helm, 3.4);
      this.shape(c, [[-26, 4], [-30, -24, -4, -28], [24, -30, 28, -4], [30, 18, 6, 25], [-20, 24, -26, 4]], this.cel(-22, 4, 20, -8, hexTint(P.helm, -0.38), P.helm, 0.3), 4);
      for (const [x, y] of [[-19, -10], [-11, -19], [1, -22], [13, -21], [-22, 3], [-17, 14], [23, -11]]) dot(this, c, x, y, 2.5, "#f4f1ff");
      this.shape(c, [[6, -11], [14, -18, 21, -13], [28, -2, 24, 8], [18, 21, 6, 21], [-8, 21, -14, 8], [-18, -6, -11, -13], [-2, -18, 6, -11]], this.cel(-14, 4, 24, -2, fur, bone, 0.24), 3);
      const blink = idle && !still && now % 3.1 < 0.12;
      if (hurt) { cross(this, c, -4, -1, 4.6, 3.2); cross(this, c, 17, -1, 3.8, 3.2); }
      else if (blink) { this.line(c, [[-10, -1], [-3, 3, 3, 1]], INK, 3); this.line(c, [[12, 1], [17, 3, 22, -1]], INK, 3); }
      else {
        const wide = atk ? 2 : 0;
        this.shape(c, [[-11, -6 - wide], [-3, -5 - wide, 4, -0.6], [4, 7, -3, 7], [-10, 6, -11, -6 - wide]], "#ffe25a", 2.8); this.shape(c, [[23, -6 - wide], [17, -5 - wide, 11.6, -0.6], [12, 7, 17, 6.6], [22, 6, 23, -6 - wide]], "#ffe25a", 2.8);
        oval(this, c, -0.6, 2.2, 2.1, 3.8, INK); oval(this, c, 17.6, 2, 1.8, 3.6, INK); dot(this, c, -1.4, 0.4, 0.9, "#ffffff"); dot(this, c, 17, 0.4, 0.8, "#ffffff");
        this.line(c, [[-13, -7.4 - wide], [-4, -6 - wide, 4.4, -1.6]], INK, 3.6); this.line(c, [[25, -7.4 - wide], [17, -6 - wide, 11.4, -1.6]], INK, 3.6);
      }
      this.shape(c, [[4, 7], [9, 2, 13.6, 6.6], [13, 11.6, 8.6, 11.6], [4.6, 11.6, 4, 7]], coral, 2.4); dot(this, c, 7, 8.6, 1.1, INK); dot(this, c, 10.8, 8.4, 1.1, INK);
      if (hurt) this.line(c, [[2, 17], [6, 13.6, 10, 16.4], [13, 18.4, 16, 15]], INK, 2.6);
      else if (atk || this.state === "win") { this.shape(c, [[-3, 13], [8, 16, 20, 11], [18, 21, 8, 21], [0, 21, -3, 13]], "#3a1230", 2.6); this.flat(c, [[4, 20], [9, 16.6, 14, 19.4], [9, 21, 4, 20]], "#ff7d66"); this.flat(c, [[12, 14.4], [18, 12.4], [16, 19.6]], "#ffffff"); }
      else { this.line(c, [[-2, 13.4], [8, 18, 19, 12]], INK, 2.6); this.shape(c, [[12, 15.4], [17, 13.6], [15.6, 20.4]], "#ffffff", 1.8); }
    });
    if (!far.lining) drawWing(far);
    if (!near.lining) drawWing(near);
    const coin = (x, y, a) => this.at(c, x, y, a, () => { this.shape(c, [[-9, 0], [-8, -4.4, 0, -4.4], [8, -4.4, 9, 0], [8, 4, 0, 4], [-8, 4, -9, 0]], P.crest, 2.8); this.line(c, [[-4, -0.6], [4, -0.6]], "#b06a14", 1.6); });
    if (this.state === "win") { const u = still ? 0.5 : (this.clock * 0.9) % 1; coin(76, -138 - Math.sin(u * Math.PI) * 56, still ? 0.3 : this.clock * 13); }     // tossing somebody's gold
    // the sack has burst
    if (!tied) upright(this, c, r, () => [[0, 0.1, 0], [12, -0.1, -5], [42, 0.05, 0], [56, 0, 0], [30, 0.2, -16], [-14, 0, 0]].forEach(([x, a, y], i) => coin(lerp(from[0], x, e), lerp(from[1] - (i % 3) * 8, y - 3, q) - Math.sin(e * Math.PI) * (16 + i * 5), a + (1 - e) * (5 + i))));
  },
});
}
