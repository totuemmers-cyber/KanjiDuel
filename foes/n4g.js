/* ============================================================
   Kanji Duel — two more N4 enemies on the bridge in the rain: the paper mage and the giant octopus
   The octopus's poses carry extra numbers for its eight arms; the engine blends them like the usual ones.
   ============================================================ */
"use strict";
{
const lerp = (a, b, e) => a + (b - a) * e;
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const more = (p, extra) => Object.assign(p, extra);
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
const loop = (A, B) => { const q = B.slice().reverse(); return [A[0], ...soft(A), q[0], ...soft(q)]; };
/* the falling body is turned; this leads back to the ground's own frame */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
/* where the opponent stands, seen from the body */
const target = (f, S) => S.B.gap + (1 - S.r.dash) * f.reach - S.r.px;

/* ===== Onmyoji: white hunting robe, tall hat, and paper that does as it is told ===== */
const PAPER = "#fffaf0", FOLD = "#c9bfe8", SEAL = "#e8452f", STROKE = "#2a1f4a";
/* a charm: strip of paper with brush strokes and a red seal; turn 0-1 = how far it shows its face */
const slip = (f, c, x, y, a, k, i, turn = 1) => f.at(c, x, y, a, () => {
  c.scale(k * turn, k);
  f.shape(c, [[-6, -15], [0, -13, 6, -15], [7, 0, 6, 15], [0, 13, -6, 15], [-5, 0, -6, -15]], i % 3 === 2 ? "#e9dcff" : PAPER, 3.2);
  f.flat(c, [[-3, -12], [3, -12], [3, -7], [-3, -7]], SEAL);
  f.line(c, i % 2 ? [[-3, -3], [3, -3.6]] : [[-3, -4], [0, -1], [3, -4]], STROKE, 1.7); f.line(c, [[0, -4], [0, 11]], STROKE, 1.7); f.line(c, [[-3, 3], [3.4, 2.4]], STROKE, 1.7); f.line(c, i % 2 ? [[-3, 10], [0, 7], [3, 10]] : [[-3, 8], [3, 7.6]], STROKE, 1.7);
});
/* a shikigami: paper doll with a face of two dots */
const doll = (f, c, x, y, a, k, turn = 1) => f.at(c, x, y, a, () => {
  c.scale(k * turn, k);
  f.shape(c, [[-3, -5], [-13, -4], [-13, 4], [-5, 3], [-7, 15], [0, 12], [7, 15], [5, 3], [13, 4], [13, -4], [3, -5]], PAPER, 3.2);
  f.ball(c, 0, -10, 5.6, PAPER, 3.2); f.flat(c, [[-4, -6], [4, -6], [3, -3], [-3, -3]], PAPER);
  f.flat(c, [[1, 2], [5, 3], [7, 15], [2, 12.8]], FOLD); f.line(c, [[-5, 3], [5, 3]], SEAL, 2.2);
  dot(f, c, -2, -10.4, 1.1, STROKE); dot(f, c, 2.4, -10.4, 1.1, STROKE);
});
/* the bird folded out of one sheet; flap -1 to 1 */
const crane = (f, c, x, y, a, k, flap) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  const w = flap * 13;
  f.shape(c, [[-2, 2], [-24, -36 - w * 0.7], [18, -2]], FOLD, 3.6);
  f.shape(c, [[-8, 0], [-52, -13], [-12, 10]], PAPER, 3.6); f.flat(c, [[-11, 5], [-49, -12], [-12, 9.4]], FOLD);
  f.shape(c, [[8, 6], [32, -14], [48, -3], [33, -5], [18, 9]], PAPER, 3.6); f.flat(c, [[33, -13], [47, -3.4], [35, -5.4]], SEAL);
  f.shape(c, [[-14, 1], [8, -7], [21, 3], [2, 16]], PAPER, 3.6); f.flat(c, [[-13, 2], [20, 3.4], [2, 15]], "#a493d8");
  f.shape(c, [[-11, 3], [-8, -50 - w], [22, 1]], PAPER, 3.6); f.flat(c, [[6, 1], [-8, -48 - w], [21, 1]], "#e4dbfa");
  f.line(c, [[-4, -24 - w * 0.4], [3, -22 - w * 0.4]], STROKE, 1.8); f.line(c, [[-5, -16], [6, -14]], STROKE, 1.8); f.line(c, [[-1, -28 - w * 0.4], [-1, -8]], STROKE, 1.8);
});
/* the five-pointed star of the art, in a ring */
const star = (f, c, x, y, R, turn, k) => {
  if (f.mode !== "ink" || k <= 0.02) return;
  f.at(c, x, y, 0, () => {
    c.scale(0.72, 1); c.rotate(turn);                                   // seen a little from the side
    const p = [0, 2, 4, 1, 3, 0].map((i) => [Math.sin(i * 1.2566) * R, -Math.cos(i * 1.2566) * R]);
    c.globalAlpha = f.alpha * k * 0.3; dot(f, c, 0, 0, R * 1.24, "#8c5cff"); c.globalAlpha = f.alpha * k;
    for (const [col, w] of [["#6a35f0", 8], ["#fff4c9", 3.2]]) { f.line(c, p, col, w); c.beginPath(); c.arc(0, 0, R * 1.1, 0, Math.PI * 2); c.stroke(); }
    c.globalAlpha = f.alpha;
  });
};
/* paper that buries him: x, y, angle, size */
const HEAP = [[-92, -10, 1.3], [-30, -9, 1.75], [-84, -36, 1.0], [-42, -35, 2.2], [-74, -14, 1.9], [-46, -12, 1.2], [-88, -24, 2.4], [-36, -22, 2.6], [-74, -46, 1.3], [-52, -45, 1.9], [-62, -30, 0.2], [-60, -14, 1.5], [-63, -50, 1.62]];
const ORBIT = [[0, 0], [1.05, 1], [2.09, 0], [3.14, 0], [4.19, 1], [5.24, 0]];

/* tall court hat of stiffened gauze, soft enough to lean back */
const hat = (f, c) => {
  f.shape(c, [[-14, -6], [-21, -26, -21, -47], [-22, -63, -10, -62], [2, -61, 6, -46], [9, -36, 13, -28], [16, -21, 16, -10], [2, -17, -14, -6]], f.cel(-16, 0, 15, -4, "#130e20", "#372c54", 0.42), 4);
  f.flat(c, [[-6, -59], [2, -57, 4.6, -44], [7, -35, 11.6, -27], [13.4, -22, 13, -17], [9.6, -17.6], [8, -26, 2, -36], [-1, -50, -6, -59]], "#6a5796");
  f.line(c, [[-15, -54], [-9, -42, -13, -30], [-14, -20, -9, -12]], "#6a5796", 1.8);
  f.shape(c, [[-15, -8.4], [1, -18.6, 16.6, -11.6], [16.4, -7.4], [1, -14.6, -14.2, -3.6]], "#ffcf5a", 2.8);
};

defineFoe({
  id: "onmyoji", level: "n4", temper: "steady", name: "陰陽", sub: "ONMYŌJI · THE PAPER MAGE", call: "HIM", size: 1.06,
  intro: "He stores his spirits under this bridge and folds them himself. A kanji on paper obeys him at once. Yours, he notes kindly, is still thinking.",
  colors: { foe: "#9d7bff", deep: "#41288f", glow: "#efe6ff", slab: "#3a2580", under: "#120e24", name: "#efe6ff" },
  palette: { robe: "#fbf8ff", trim: "#ffcf5a", skin: "#fbe3cd", helm: "#2c2342", crest: "#9d7bff", cloth: "#7a4df0" },
  crest: [
    { fill: "#9d7bff", stroke: "#1a1230", "stroke-width": "2", d: "M6 30 20 26 26 54 12 58ZM94 30 80 26 74 54 88 58Z" },
    { fill: "#e8452f", d: "M11 33 18 31 19.6 38 12.6 40ZM89 33 82 31 80.4 38 87.4 40Z" },
    { fill: "#fbf8ff", stroke: "#1a1230", "stroke-width": "2.4", d: "M4 104Q14 78 40 76H60Q86 78 96 104Z" },
    { fill: "#7a4df0", stroke: "#1a1230", "stroke-width": "2", d: "M34 74Q50 92 66 74L70 82Q50 104 30 82Z" },
    { fill: "#1a1230", d: "M24 26H76L78 56 70 66 30 66 22 56Z" },
    { fill: "#fbe3cd", stroke: "#1a1230", "stroke-width": "2", d: "M28 26H72L73 52Q70 72 50 84 30 72 27 52Z" },
    { fill: "#dba98f", d: "M50 26H72L73 52Q70 72 50 83Z", opacity: ".5" },
    { fill: "#1a1230", d: "M24 26 34 28 31 46 33 66 26 74 20 50ZM76 26 66 28 69 46 67 66 74 74 80 50Z" },
    { fill: "none", stroke: "#1a1230", "stroke-width": "4", "stroke-linecap": "round", d: "M32 53Q39 43 46 52M68 53Q61 43 54 52M42 69Q50 76 59 67" },
    { fill: "#7a4df0", d: "M31 56Q38 60 45 55L44 58Q37 62 32 59ZM69 56Q62 60 55 55L56 58Q63 62 68 59Z" },
    { fill: "#2c2342", stroke: "#1a1230", "stroke-width": "2.4", d: "M24 28Q22-4 34-20 48-28 62-22 78-6 76 28 50 20 24 28Z" },
    { fill: "#6a5796", d: "M34 18Q32-4 41-15L46-16Q38-2 40 17Z" },
    { fill: "#ffcf5a", d: "M23 28Q50 18 77 28L77 34Q50 24 23 34Z" },
  ],
  build: { leg: [33, 34], arm: [27, 27], spine: 45, neck: 15, chains: [[0.2, -13, 8, 8, 0.5]], gap: 176, size: 1, hop: 16, drop: [46, -5, 0.04] },
  poses: {
    idle:   more(pose(-4, -62, 0.0, 0.02, 47, -88, -0.95, 14, 0, -20, 0, -45, -118), { oa: -1.75, op: 0 }),
    coil:   more(pose(-15, -56, -0.14, 0.12, 27, -84, -1.3, 20, 0, -34, 0, 34, -108), { oa: -1.45, op: 0 }),
    dash:   more(pose(6, -58, 0.18, -0.06, 34, -82, -1.3, 34, -10, -40, -10, 10, -100), { oa: -1.2, op: 0.4 }),
    strike: more(pose(10, -53, 0.24, -0.14, 78, -102, -0.4, 44, 0, -46, 0, -46, -112), { oa: -2.6, op: 1 }),
    follow: more(pose(11, -52, 0.28, -0.16, 78, -92, -0.15, 44, 0, -47, 0, -48, -106), { oa: -2.7, op: 1 }),
    hit:    more(pose(-14, -58, -0.36, -0.28, 26, -124, -1.9, 26, -5, -32, 0, -54, -116), { oa: -2.4, op: 0.5 }),
    win:    more(pose(-4, -64, -0.05, -0.04, 34, -87, -1.28, 14, 0, -20, 0, -46, -130), { oa: -1.6, op: 1 }),
    fall:   more(pose(2, -62, 0.02, -0.08, 26, -86, 0, 12, -4, 0, 0, 22, -118), { oa: -1.2, op: 0 }),
  },
  draw(c, S) {
    const { r, P, spine } = S, t = this.t, now = calm() ? 0 : this.clock, held = this.holds(), idle = this.state === "idle", win = this.state === "win", atk = this.state === "attack" ? t : 0, hurt = this.state === "hit" && t < 0.36, lie = clamp(-r.tilt / 1.45, 0, 1);
    const white = P.robe, pale = "#c6bbe6", violet = P.cloth, plum = "#45289c", gold = P.trim, hair = P.helm, black = "#120d1e";
    const drift = clamp(-(((this.cloth[0] || [])[3] || {}).vx || 0) * 0.02, -12, 12), g = [Math.sin(r.tilt), Math.cos(r.tilt)];
    this.fan = num(r.op, 0);
    /* charms and dolls circle him; before the blow they rush into the star */
    const near0 = [r.wx, r.wy], packed = atk ? Math.min(ramp(atk, 0.03, 0.13), 1 - ramp(atk, 0.52, 0.78)) : 0, wide = hurt ? 1.3 : win ? 1.12 : 1;
    const orbit = (i) => { const a = now * (win ? 1.5 : 0.8) + ORBIT[i][0]; return [r.hx + Math.cos(a) * 68 * wide, -60 + Math.sin(a) * 19 + wave(this, 1.7, i * 2) * 4 - (win ? 8 : 0), a]; };
    const circle = (front) => { if (held && packed < 0.95) for (let i = 0; i < 6; i++) {
      const [x, y, a] = orbit(i), s = Math.sin(a); if ((s > 0) !== front) continue;
      const k = (0.86 + s * 0.16) * (1 - packed), X = lerp(x, r.hx + 52, packed), Y = lerp(y, -98, packed), turn = 0.72 + 0.28 * Math.sin(a * 2 + i);
      if (ORBIT[i][1]) doll(this, c, X, Y, Math.cos(a) * 0.25 + (hurt ? 0.6 : 0), k * 1.05, turn); else slip(this, c, X, Y, Math.cos(a) * 0.3 + wave(this, 2.1, i) * 0.12 + (hurt ? 0.7 : 0), k * 1.04, i, turn);
    } };
    /* rain slides off an unseen dome around him */
    if (this.mode === "ink" && !calm() && (idle || win)) for (let i = 0; i < 7; i++) {
      const p = (now * 0.75 + i * 0.381) % 1, x0 = [-58, 40, -14, 64, 12, -36, 26][i], sd = x0 < 0 ? -1 : 1, a0 = Math.asin(Math.abs(x0) / 92), q = ramp(p, 0.16, 0.8), a = lerp(a0, 1.75, q * q), top = (b) => [sd * Math.sin(b) * 92, -88 - Math.cos(b) * 116];
      const A = p < 0.16 ? [x0, lerp(-214, top(a0)[1], p / 0.16)] : top(a), B = p < 0.16 ? [x0, A[1] - 7] : top(Math.max(a0, a - 0.1));
      c.globalAlpha = this.alpha * (1 - ramp(p, 0.7, 0.86)) * 0.85; this.line(c, [B, A], "#d6ecff", 2.2); c.globalAlpha = this.alpha;
    }
    circle(false);
    /* back panel of the robe */
    const ch = this.cloth[0]; if (lie > 0.2) this.cloth[0] = ch.map((p) => (p.y > -8 ? { x: p.x, y: -8 + (p.y + 8) * 0.1, vx: p.vx } : p));
    this.ribbon(c, S, 0, 20, 29, white, "#9d7bff"); this.cloth[0] = ch;
    /* hunting robe: huge sleeves, sewn on only at the back, so that the violet robe beneath shows at the shoulder */
    const arm = (sx, to, dim, bend, k) => {
      const sh = spine(sx, S.B.spine - 9), [l1, l2] = S.B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), m = Math.min(1, (l1 + l2 - 0.5) / d), h = [lerp(sh[0], to[0], m), lerp(sh[1], to[1], m)], el = joint(sh[0], sh[1], h[0], h[1], l1, l2, bend);
      const L = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, u = [(h[0] - el[0]) / L, (h[1] - el[1]) / L];
      let o = [g[0] - Math.abs(u[1]) * 0.5 * g[1], g[1] + Math.abs(u[1]) * 0.5 * g[0]]; const ol = Math.hypot(o[0], o[1]); o = [o[0] / ol, o[1] / ol];
      const sw = clamp(-drift * 0.6, -7, 7) + wave(this, 1.6, sx) * 1.6, e = [h[0] - u[0] * 8, h[1] - u[1] * 8], a = [e[0] - o[0] * 6, e[1] - o[1] * 6], b = [e[0] + o[0] * k - u[0] * 6 + sw, e[1] + o[1] * k - u[1] * 6], hx = Math.round(h[0] / 4) * 4;
      const fill = dim ? pale : hx > sh[0] ? this.cel(hx - 46, 0, hx + 4, 0, pale, white, 0.2) : this.cel(hx - 6, 0, hx + 46, 0, white, pale, 0.6);
      // mouth of the sleeve with its lining, the forearm inside
      const lip = [(a[0] + b[0]) / 2 + u[0] * 9, (a[1] + b[1]) / 2 + u[1] * 9];
      this.shape(c, [a, [lip[0], lip[1], b[0], b[1]], [e[0] - u[0] * 14, e[1] - u[1] * 14]], dim ? plum : violet, 4); this.flat(c, [[a[0] - u[0] * 3, a[1] - u[1] * 3], [e[0] + o[0] * k * 0.4 + u[0] * 3, e[1] + o[1] * k * 0.4 + u[1] * 3, b[0] - o[0] * 7, b[1] - o[1] * 7], [e[0] - u[0] * 14, e[1] - u[1] * 14]], dim ? "#2a1766" : plum);
      this.limb(c, [h[0] - u[0] * 12, h[1] - u[1] * 12], h, 5.4, 4.6, dim ? hexTint(P.skin, -0.2) : P.skin, 1);
      const s0 = [sh[0] - o[0] * 6 - u[0] * 4, sh[1] - o[1] * 6 - u[1] * 4];
      this.shape(c, [s0, [el[0] - o[0] * 8, el[1] - o[1] * 8, a[0], a[1]], [e[0] + o[0] * k * 0.5 - u[0] * 5, e[1] + o[1] * k * 0.5 - u[1] * 5, b[0], b[1]], [(b[0] + el[0] + o[0] * k) / 2 + o[0] * 3, (b[1] + el[1] + o[1] * k) / 2 + o[1] * 3, el[0] + o[0] * k * 0.74 - u[0] * 6, el[1] + o[1] * k * 0.74 - u[1] * 6], [(el[0] + sh[0]) / 2 + o[0] * (k * 0.3 + 5), (el[1] + sh[1]) / 2 + o[1] * (k * 0.3 + 5), sh[0] + o[0] * 13 - u[0] * 4, sh[1] + o[1] * 13 - u[1] * 4], [sh[0] - u[0] * 9 + o[0] * 2, sh[1] - u[1] * 9 + o[1] * 2]], fill);
      // cord threaded through the hem, its ends hang down
      const p = (q, w) => [q[0] - u[0] * w, q[1] - u[1] * w], m1 = [e[0] + o[0] * k * 0.5 - u[0] * 10, e[1] + o[1] * k * 0.5 - u[1] * 10];
      if (this.mode === "ink") { c.setLineDash([6, 4.6]); this.line(c, [p(a, 5), [...m1, ...p(b, 5)]], dim ? plum : violet, 2.8); c.setLineDash([]); }
      for (const w of [3, 7]) this.line(c, [[b[0] - u[0] * w, b[1] - u[1] * w], [b[0] - u[0] * w + g[0] * 11 - sw * 0.5, b[1] - u[1] * w + g[1] * 11]], dim ? plum : violet, 2.4);
      this.line(c, [[el[0] + o[0] * 4, el[1] + o[1] * 4], [el[0] + o[0] * k * 0.4 - u[0] * 2, el[1] + o[1] * k * 0.4 - u[1] * 2, el[0] + o[0] * k * 0.62, el[1] + o[1] * k * 0.62]], dim ? "#9d8fc9" : "#a99bd4", 1.8);
      return { sh, el, h, u };
    };
    /* far hand: two raised fingers and the charm between them */
    const far = (() => {
      const fx = r.ox, sh = spine(-9, S.B.spine - 6), out = fx < sh[0] ? -1 : 1, lit = atk > 0.03 && atk < 0.5;
      const A = arm(-9, [r.ox, r.oy], true, out, 42 * (1 - lie * 0.6)), skin = hexTint(P.skin, -0.12), a = num(r.oa, -1.7);
      if (held) slip(this, c, A.h[0] + Math.cos(a) * 24, A.h[1] + Math.sin(a) * 24, a + Math.PI / 2 + wave(this, 2.6) * 0.05, lit ? 1.1 : 1, 0);
      for (const q of [-2.4, 2.4]) this.limb(c, [A.h[0] + Math.sin(-a) * q * 0.6, A.h[1] + Math.cos(a) * q * 0.6], [A.h[0] + Math.cos(a) * 12 - Math.sin(a) * q, A.h[1] + Math.sin(a) * 12 + Math.cos(a) * q], 2.5, 2.1, skin, 1);
      this.handOn(c, A.h, skin, 5); return A;
    })();
    /* ballooning trousers tied at the ankle, lacquered shoes */
    for (const [fx, fy, side] of [[r.bx, r.by, -1], [r.fx, r.fy, 1]]) {
      const hip = [r.hx + side * 6, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, ...S.B.leg, -1), col = side > 0 ? violet : plum, back = Math.min(17, 17 - lie * 7);
      this.shape(c, [[fx - 7, fy - 16], [fx + 6, fy - 16], [fx + 7, fy - 5], [fx - 7, fy - 5]], pale, 3.4);
      this.shape(c, [[fx - 9, fy - 8], [fx - 10, fy], [fx + 15, fy], [fx + 19, fy - 9, fx + 10, fy - 9], [fx + 3, fy - 4, fx - 9, fy - 8]], "#2a2140", 3.6); this.line(c, [[fx + 9, fy - 6], [fx + 13, fy - 6, fx + 14, fy - 3]], "#8d7bc0", 1.8);
      this.shape(c, [[hip[0] + 12, hip[1] - 4], [kn[0] + 19, kn[1] - 2, fx + 17, fy - 27], [fx + 18, fy - 11, fx + 5, fy - 12], [fx - 1, fy - 9, fx - 7, fy - 12], [fx - back - 2, fy - 10, fx - back, fy - 27], [kn[0] - 15, kn[1] + 2, hip[0] - 13, hip[1] - 2]], this.cel(-30, 0, 34, 0, hexTint(col, -0.36), col, side > 0 ? 0.44 : 0.62));
      const ink = hexTint(col, -0.5); this.line(c, [[hip[0] + 4, hip[1] + 14], [kn[0] + 8, kn[1], fx + 4, fy - 15]], ink, 1.8); this.line(c, [[hip[0] - 4, hip[1] + 16], [kn[0] - 4, kn[1] + 2, fx - 6, fy - 16]], ink, 1.8);
      if (side > 0) this.line(c, [[kn[0] + 9, kn[1] - 6], [kn[0] + 14, kn[1] + 6, fx + 12, fy - 25]], "#b79bff", 2.2);
    }
    /* front panel, body, round collar */
    this.at(c, r.hx, r.hy, r.torso * 0.3, () => {
      const w = -drift * 0.5 + wave(this, 1.6) * 1.5, H = 41;
      this.shape(c, [[-14, -8], [-17, 14, -14 + w, H - 5], [-2 + w, H + 3, 18 + w, H - 1], [20, 14, 14, -8]], this.cel(-16, 0, 20, 0, pale, white, 0.26));
      this.line(c, [[-13.6 + w, H - 9], [-2 + w, H - 1, 18 + w, H - 5]], violet, 3); this.line(c, [[0, 0], [2, 18, 1 + w, H - 8]], "#a99bd4", 1.8);
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-14, -4], [-20, -26, -17, -42], [0, -52, 14, -43], [21, -26, 14, -4]], this.cel(-17, 0, 18, 0, pale, white, 0.26));
      this.line(c, [[11, -42], [14, -26, 10, -9]], violet, 3); this.line(c, [[-6, -14], [-2, -24, -6, -34]], "#a99bd4", 1.8);
      this.shape(c, [[-16, -10], [15.4, -10], [15, -2], [-15, -2]], this.cel(-15, 0, 16, 0, plum, violet, 0.4), 3.4); this.line(c, [[-14, -6], [14, -6]], gold, 2);
      this.shape(c, [[-10, -47], [2, -39, 13, -47], [14, -42], [3, -33, -11, -42]], violet, 3.2);
      // his star, embroidered
      this.at(c, 2, -23, 0, () => this.line(c, [0, 2, 4, 1, 3, 0].map((i) => [Math.sin(i * 1.2566) * 7, -Math.cos(i * 1.2566) * 7]), "#7a4df0", 1.9));
    });
    /* head */
    const bare = held ? 0 : ramp(t, 0.08, 0.16);
    this.at(c, S.head[0] + 1, S.head[1], r.torso * 0.35 + r.head, () => {
      const skin = P.skin; c.scale(1.18, 1.18);
      const stern = atk > 0.03 && atk < 0.6;
      this.limb(c, [-1, 8], [-2, 18], 5, 5.4, hexTint(skin, -0.25), 1);
      this.shape(c, [[-3, 12], [-13, 13, -14, -2], [-14, -17, 2, -17], [16, -16, 15, -4], [6, 2, -3, 12]], this.cel(-14, 0, 14, 0, black, hair, 0.4), 3.6);
      if (bare) this.shape(c, [[-9, -13], [-17, -22], [-10, -21], [-8, -28], [-3, -21], [3, -25], [0, -14]], hair, 3.2);      // the topknot that nobody should ever see
      this.shape(c, [[-7, -9], [3, -15, 13, -10], [16.4, -3], [15.4, 5], [13.4, 12, 8, 16.6], [0, 15, -6, 7]], this.cel(-7, 0, 16, 0, "#dda88f", skin, 0.32), 3.2);
      this.flat(c, [[-9, -2], [-4, -4, -4, 1], [-4, 6, -8, 5]], "#dda88f");
      if (hurt) { this.line(c, [[-2, -4], [5, -1], [-1, 2]], INK, 2.3); this.line(c, [[16, -4], [10.8, -1], [15.4, 1.6]], INK, 2.3); this.shape(c, [[7, 8], [10, 6, 13, 8.4], [11, 13, 7, 8]], "#7c1f35", 2); }
      else if (!held && t > 0.3) { this.line(c, [[-1.6, -2], [3, 2.4, 7.4, -0.6]], INK, 2.3); this.line(c, [[10.8, -0.6], [13, 2, 15.8, -2]], INK, 2.3); this.line(c, [[6, 10.4], [8, 8, 10, 10], [12, 11.4, 13.4, 9]], "#8c2b45", 2); }
      else {
        if (stern) {                                                      // now the eyes open
          this.flat(c, [[-2.6, -4.6], [4, -5, 8, 0], [3, 2, -2.6, -4.6]], "#fff"); this.flat(c, [[16.2, -4.4], [13, -4.6, 10.6, 0], [14, 1.4, 16.2, -4.4]], "#fff"); dot(this, c, 4.4, -1.8, 2, violet); dot(this, c, 13.2, -1.9, 1.7, violet);
          this.line(c, [[-4.4, -5.8], [3, -6, 8.4, -0.4]], INK, 2.6); this.line(c, [[17, -5.4], [13.4, -5.4, 10.4, -0.4]], INK, 2.4);
        } else {
          this.line(c, [[-4.4, -2.8], [-2.6, -1.4], [2.4, -6, 7.6, -0.4]], INK, 2.5); this.line(c, [[10.8, -0.4], [13, -5, 15.8, -1.6]], INK, 2.4);
          this.line(c, [[-1, 1], [3, 0, 6.6, 1.6]], "#a27bff", 1.7);
        }
        this.line(c, stern ? [[-2, -9], [4, -9, 8, -5.4]] : [[-1.6, -8.4], [3, -11.4, 7.6, -8.8]], INK, 1.7); this.line(c, stern ? [[16, -8.6], [13, -8.4, 11, -5.6]] : [[11.2, -9], [13.4, -10.8, 15.6, -8]], INK, 1.7);
        this.line(c, stern ? [[6, 10.6], [9.6, 12, 13.2, 8.4]] : [[4.8, 9], [8.8, 13.8, 13.8, 8]], "#6b2338", 1.5); this.line(c, [[7.6, 12.6], [9.4, 13.2, 11, 12.2]], "#c98a78", 1.4);
      }
      this.line(c, [[10, 1.6], [11.6, 5], [9.6, 5.6]], "#c08a72", 1.5);
      this.shape(c, [[-9, -12], [1, -14], [-3, -6], [-3.4, 6, -6, 18], [-9, 8, -11, 4]], hair, 2.8);                      // side lock
      if (!bare) hat(this, c); else if (t > 0.5) slip(this, c, 4, -9, -0.2, 0.86, 1);
    });
    /* near hand with the fan */
    if (held) this.weapon(c, r.wx, r.wy, r.wa);
    const N = arm(8, near0, false, 1, 48 * (1 - lie * 0.62));
    this.handOn(c, N.h, P.skin, 5.4); this.at(c, N.h[0], N.h[1], r.wa, () => { for (const x of [-2, 1.6]) this.line(c, [[x, 0], [x + 0.6, 4]], "#c08a72", 1.5); });
    circle(true);
    /* the attack: star, then the bird in a high arc with a flight of charms behind it */
    if (atk) {
      const k = Math.min(ramp(atk, 0.03, 0.1), 1 - ramp(atk, 0.18, 0.28)), sx = lerp(r.hx + 66, r.hx + 92, ramp(atk, 0.12, 0.2)), sy = -100 - r.lift, tx = target(this, S);
      star(this, c, sx, sy, 28 * (0.6 + 0.4 * ramp(atk, 0.03, 0.12)) + ramp(atk, 0.2, 0.36) * 8, atk * 3, k);
      if (!calm()) {
        const at = (e) => { if (e <= 1) { const m = [(sx + tx) / 2 - 6, -214]; return [(1 - e) ** 2 * sx + 2 * e * (1 - e) * m[0] + e * e * (tx - 14), (1 - e) ** 2 * sy + 2 * e * (1 - e) * m[1] + e * e * -88]; } const q = e - 1; return [tx - 14 + q * 52, -88 + q * 62 - q * q * 90]; };
        const E = (d) => (atk - 0.135 - d) / 0.098, dir = (e) => { const a = at(e), b = at(e + 0.04); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
        const lead = E(0), fade = 1 - ramp(atk, 0.4, 0.5);
        if (lead > 0 && fade > 0) {
          const now0 = Math.min(lead, 1.25), A = [], B = [], s = clamp(lead - 1.1, 0, 1.3) / 1.3;                       // the cut it leaves in the air
          for (let i = 0; i <= 14; i++) { const e = lerp(s * 1.2, now0, i / 14), p = at(e), a = dir(e), w = 11 * Math.sin(i / 14 * 2.7) * fade; A.push([p[0] + Math.sin(a) * w, p[1] - Math.cos(a) * w]); B.push([p[0] - Math.sin(a) * w * 0.8, p[1] + Math.cos(a) * w * 0.8]); }
          this.flat(c, loop(A, B), "#7a4df0"); this.flat(c, loop(A, B.map((p, i) => [lerp(A[i][0], p[0], 0.5), lerp(A[i][1], p[1], 0.5)])), "#d9c8ff");
          for (let i = 5; i > 0; i--) { const e = E(0.012 + i * 0.034); if (e > 0 && e < 2.1) { const p = at(e), off = (i % 2 ? 1 : -1) * 9; slip(this, c, p[0] + off, p[1] + off * 0.8, dir(e) + Math.PI / 2 + Math.sin(i * 2 + atk * 9) * 0.5, (1.02 - Math.max(0, e - 1.5)) * fade, i); } }
          const p = at(Math.min(lead, 1.9)), kk = (0.5 + Math.min(lead, 1) * 0.86) * fade;
          if (kk > 0.05) crane(this, c, p[0], p[1], lead < 1 ? lerp(dir(lead) * 0.75, 0.42, lead ** 3) : lerp(0.42, -0.2, clamp(lead - 1, 0, 1)), kk, Math.sin(atk * 42));
          if (lead > 0.95 && lead < 2.2) for (const [x, y, l] of [[-20, -26, -2.4], [2, -34, -1.5], [22, -24, -0.7], [-24, 8, 2.8], [20, 14, 0.6]]) { const q = ramp(lead, 0.95, 2.2), d = 8 + q * 20; this.line(c, [[tx - 8 + x + Math.cos(l) * d, -82 + y + Math.sin(l) * d], [tx - 8 + x + Math.cos(l) * (d + 14 * (1 - q)), -82 + y + Math.sin(l) * (d + 14 * (1 - q))]], "#fff4c9", 3.4); }
        }
      }
    }
    /* beaten: his own paper comes down on him, and the hat is off */
    if (!held) world(this, c, S, () => {
      const e = ramp(t, 0.1, 0.72), x = lerp(-8, -170, e), hop = t > 0.72 ? Math.sin(ramp(t, 0.72, 0.9) * Math.PI) * 5 : 0;
      if (bare) this.at(c, x, lerp(-140, -3, e * e) - Math.sin(e * Math.PI) * 34 - hop, lerp(-0.2, -6.05, e), () => { c.scale(1.18, 1.18); c.translate(0, 9); hat(this, c); });
      HEAP.forEach(([hx, hy, a], i) => {
        const q = ramp(t, 0.12 + i * 0.022, 0.5 + i * 0.028), from = i < 6 ? orbit(i) : [hx + (i % 5 - 2) * 26, -190 - (i % 4) * 16]; if (q <= 0 && i > 5) return;
        slip(this, c, lerp(from[0], hx, q) + Math.sin(q * 7 + i) * 9 * (1 - q), lerp(from[1], hy, q * q), a + (1 - q) * 3, 1 + ramp(q, 0, 0.5) * 0.42, i);
      });
      const q = ramp(t, 0.55, 0.9); if (q > 0) doll(this, c, -63, lerp(-150, -73, q * q), 0.1, 1.05);
    });
  },
  weapon(c, x, y, a) {                                                    // folding fan, turns in his hand; this.fan = how far it is open
    const op = num(this.fan, 0), half = 0.07 + op * 0.98, R = 37;
    this.at(c, x, y, a, () => {
      if (op > 0.06) {
        const n = 8, rim = [], inner = []; for (let i = 0; i <= n; i++) { const q = -half + half * 2 * i / n, d = i % 2 ? R + 1.6 : R - 1; rim.push([Math.cos(q) * d, Math.sin(q) * d]); inner.push([Math.cos(q) * 14, Math.sin(q) * 14]); }
        for (let i = 0; i <= n; i += 2) this.line(c, [[0, 0], inner[i]], INK, 3);
        this.shape(c, [...rim, ...inner.slice().reverse()], "#6a3fe0", 3.8);
        for (let i = 0; i < n; i += 2) this.flat(c, [rim[i], rim[i + 1], inner[i + 1], inner[i]], "#8a62f5");
        this.line(c, rim.map(([u, v]) => [u * 0.9, v * 0.9]), "#ffcf5a", 2.4);
        if (op > 0.6) { const m = 24; dot(this, c, m, 0, 7, "#ffcf5a"); this.line(c, [0, 2, 4, 1, 3, 0].map((i) => [m + Math.cos(i * 1.2566) * 6, Math.sin(i * 1.2566) * 6]), "#3a2090", 1.5); }
      }
      for (const s of op > 0.06 ? [-1, 1] : [1]) this.at(c, 0, 0, s * half * (op > 0.06 ? 1 : 0), () => { this.shape(c, [[-9, -2.4], [R, -3.6], [R + 2, 0], [R, 3.6], [-9, 2.4]], this.cel(0, -4, 0, 4, "#5a4a86", "#241a3c", 0.5), 3.4); this.line(c, [[24, -2.4], [24, 2.4]], "#ffcf5a", 2.6); });
      this.ball(c, 0, 0, 2.6, "#ffcf5a", 2.4);
      const q = this.holds() ? [[-9, 0], [-15, 3, -14, 10], [-14, 18]] : [[-9, 0], [-16, -3, -20, 2], [-29, 2.6]];
      this.line(c, q.slice(0, 2), "#ffcf5a", 2); this.line(c, [[...q[1]].slice(2), q[2]], "#9d7bff", 4);
    });
  },
});

/* ===== Odako: the giant octopus; it has collected a few things on its way up =====
   Each pose lists for every arm: where it ends x, y, its direction there, and how far the tip curls (+ = clockwise). */
const ARMS = [ // root under the head, direction there, the same when beaten, width, side of the suckers, step of the curl
  { p: [-22, -56], a: -2.75, z: -2.9, w: 11, s: 1, l: 4.6, far: 1 },     // 0 umbrella
  { p: [20, -54], a: -0.5, z: -0.2, w: 11, s: -1, l: 4.4, far: 1 },      // 1 lantern
  { p: [-22, -44], a: 2.6, z: 2.9, w: 12, s: -1, l: 5.4, far: 1 },       // 2 on the planks, behind
  { p: [18, -44], a: 0.7, z: 0.3, w: 12, s: 1, l: 5.2, far: 1 },         // 3 on the planks, in front
  { p: [18, -48], a: 0.55, z: 0.2, w: 14, s: 1, l: 5.4 },                // 4 the first to hit
  { p: [8, -44], a: 1.0, z: 0.7, w: 14, s: 1, l: 5.4 },                 // 5 the second
  { p: [-18, -48], a: 2.6, z: 2.9, w: 13.5, s: -1, l: 4.8 },            // 6 sandal
  { p: [-4, -42], a: 2.0, z: 2.4, w: 14, s: -1, l: 5.6 },                // 7 on the planks, near
];
const tako = (hx, hy, lean, fx, bx, list) => list.reduce((o, [x, y, a, q], i) => more(o, { ["x" + i]: x, ["y" + i]: y, ["a" + i]: a, ["q" + i]: q }), pose(hx, hy, lean, 0, 40, -80, 0, fx, 0, bx, 0, 0, 0));
const bend = (p, a, q, b, n, k0, k1) => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [p[0] + Math.cos(a) * d * k0, p[1] + Math.sin(a) * d * k0], v = [q[0] - Math.cos(b) * d * k1, q[1] - Math.sin(b) * d * k1];
  return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), s = 1 - t; return [0, 1].map((j) => s * s * s * p[j] + 3 * s * s * t * u[j] + 3 * s * t * t * v[j] + t * t * t * q[j]); });
};
/* side(k) of a bent tube: -1 = left of its direction, 1 = right; ws = half widths */
const tube = (pts, ws) => {
  const n = pts.length, N = pts.map((p, j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  return (k) => pts.map((p, j) => [p[0] + N[j][0] * ws[j] * k, p[1] + N[j][1] * ws[j] * k]);
};
/* paper umbrella, handle along +y, canopy at the top; o = 1 open */
const umbrella = (f, c, x, y, a, o = 1) => f.at(c, x, y, a, () => {
  const W = 45 * o, teal = "#1f8fa6", deep = "#125468";
  f.shape(c, [[-1.8, -4], [1.8, -4], [1.8, 60], [-1.8, 60]], "#c98f4a", 3.2); f.shape(c, [[-2.8, 50], [2.8, 50], [2.8, 62], [-2.8, 62]], "#3a2340", 3);
  f.shape(c, [[-W, 8], [-W * 0.6, 3, 0, 6], [W * 0.6, 3, W, 8], [W * 0.7, 16, 0, 14], [-W * 0.7, 16, -W, 8]], "#0c3a4a", 3.6);
  for (const q of [-0.7, -0.35, 0.35, 0.7]) f.line(c, [[0, 20], [W * q, 8]], "#c98f4a", 1.6);
  f.shape(c, [[-W, 9], [-W * 0.62, -16, 0, -25], [W * 0.62, -16, W, 9], [W * 0.84, 3, W * 0.62, 8.4], [W * 0.46, 3, W * 0.22, 8.8], [0, 3.6, -W * 0.22, 8.8], [-W * 0.46, 3, -W * 0.62, 8.4], [-W * 0.84, 3, -W, 9]], f.cel(-45, 0, 45, 0, deep, teal, 0.4), 4);
  f.flat(c, [[-W * 0.72, -4.6], [0, -20, W * 0.72, -4.6], [W * 0.84, 0.6], [0, -13, -W * 0.84, 0.6]], "#fff1d2"); f.flat(c, [[-W * 0.72, -4.6], [-W * 0.4, -10.6, -W * 0.16, -12.2], [-W * 0.18, -6.4], [-W * 0.5, -4.4, -W * 0.84, 0.6]], "#cdb79a");
  for (const q of [-0.62, -0.22, 0.22, 0.62]) f.line(c, [[0, -24], [W * q * 0.8, -10, W * q, 8]], "#0c3a4a", 1.6);
  f.shape(c, [[-5, -22], [-3, -30], [3, -30], [5, -22], [0, -20, -5, -22]], "#3a2340", 3);
});
/* paper lantern hanging from 0,0 */
const lantern = (f, c, x, y, a, lit) => f.at(c, x, y, a, () => {
  if (f.mode === "ink" && lit > 0.05) for (const [q, al] of [[34, 0.13], [25, 0.18]]) { c.globalAlpha = f.alpha * al * lit; dot(f, c, 0, 23, q + wave(f, 9) * 1.2, "#ffd76a"); c.globalAlpha = f.alpha; }
  f.line(c, [[0, 0], [0, 9]], INK, 3);
  f.shape(c, [[-7, 8], [7, 8], [7, 12], [-7, 12]], "#3a2340", 3); f.shape(c, [[-7, 34], [7, 34], [7, 38], [-7, 38]], "#3a2340", 3);
  f.shape(c, [[-7, 12], [-20, 15, -15, 25], [-14, 32, -7, 34], [7, 34], [14, 32, 15, 25], [20, 15, 7, 12]], lit > 0.05 ? f.cel(-14, 0, 14, 0, "#ffb545", "#fff0a8", 0.36) : "#a8977f", 3.6);
  for (const v of [17.4, 23, 28.6]) f.line(c, [[-14, v], [0, v + 2.4, 14, v]], lit > 0.05 ? "#d97f1e" : "#6e6052", 1.5);
  f.line(c, [[-5, 21], [7, 20.6]], "#b3271e", 2.2); f.line(c, [[1, 16], [1, 21], [-5, 29]], "#b3271e", 2.2); f.line(c, [[1, 21], [7, 28.6]], "#b3271e", 2.2);     // 大, big
  f.line(c, [[0, 38], [0, 45]], "#e8452f", 2.6);
});
/* a straw sandal, toe along +x, held by the heel */
const sandal = (f, c, x, y, a, k = 1) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  f.shape(c, [[-13, -9], [2, -13, 18, -12], [35, -12, 35, 0], [35, 12, 18, 12], [2, 13, -13, 9], [-19, 0, -13, -9]], f.cel(0, -12, 0, 12, "#f3d58a", "#c08f42", 0.6), 3.8);
  for (const u of [-9, 0, 9, 18, 27]) f.line(c, [[u, -9.4], [u + 2.4, 0, u, 9.4]], "#94682c", 1.6);
  f.line(c, [[-4, -10], [10, -6, 22, 0], [10, 6, -4, 10]], INK, 6.4); f.line(c, [[-4, -10], [10, -6, 22, 0], [10, 6, -4, 10]], "#3fa0ff", 3.6);
});

defineFoe({
  id: "odako", level: "n4", temper: "heavy", name: "大蛸", sub: "ŌDAKO · THE GIANT OCTOPUS", call: "IT", size: 1.1,
  intro: "It came up for the lantern, stayed for the umbrella and took someone's sandal. Eight arms, eight brushes, and all the ink is its own.",
  colors: { foe: "#ff4a36", deep: "#8a1420", glow: "#ffd9c4", slab: "#8c1a22", under: "#160d24", name: "#ffe3c2" },
  palette: { robe: "#ff4a36", trim: "#fff1d2", skin: "#ffc9a4", helm: "#a81a26", crest: "#ff4a36", cloth: "#1f8fa6" },
  crest: [
    { fill: "#c22a26", stroke: "#1c0d18", "stroke-width": "2.4", d: "M30 74Q8 70 4 84 2 96 14 94 6 104 24 104L40 84ZM70 74Q92 70 96 84 98 96 86 94 94 104 76 104L60 84Z" },
    { fill: "#ff4a36", stroke: "#1c0d18", "stroke-width": "2.8", d: "M24 58Q22 46 28 38 4 20 12-4 24-24 50-24 76-24 88-4 96 20 72 38 78 46 76 58 82 78 66 86L50 92 34 86Q18 78 24 58Z" },
    { fill: "#c22a26", d: "M50-22Q75-22 86-4 94 20 70 38 77 46 75 58 81 78 66 85L50 91Q72 70 62 40 84 10 50-22Z" },
    { fill: "#ff9a80", d: "M22 14Q14-6 34-16L38-11Q24-2 29 12Z" },
    { fill: "#fff1d2", stroke: "#1c0d18", "stroke-width": "2.2", d: "M24 34Q50 44 76 34L79 46Q50 57 21 46Z" },
    { fill: "#1f8fa6", d: "M31 37 38 39 34 50 27 48ZM45 40 53 40 50 52 42 51ZM60 39 67 37 67 49 59 51Z" },
    { fill: "#ffd23f", stroke: "#1c0d18", "stroke-width": "2.6", d: "M34 50A11 11 0 1 0 34 72 11 11 0 1 0 34 50ZM66 50A11 11 0 1 0 66 72 11 11 0 1 0 66 50Z" },
    { fill: "#1c0d18", d: "M26 60H42V66H26ZM58 60H74V66H58Z" },
    { fill: "#c22a26", stroke: "#1c0d18", "stroke-width": "2", d: "M22 60Q22 49 34 49 44 49 46 62ZM78 60Q78 49 66 49 56 49 54 62Z" },
    { fill: "#ff7a5e", stroke: "#1c0d18", "stroke-width": "2.4", d: "M42 72H58L62 86Q50 94 38 86Z" },
    { fill: "#4a0c1c", d: "M42 84Q50 80 58 84 50 91 42 84Z" },
  ],
  build: { leg: [30, 30], arm: [20, 20], spine: 40, neck: 10, chains: [], gap: 158, size: 1, hop: 9 },
  poses: {
    idle:   tako(-10, -60, -0.2, 48, -62, [[-72, -124, -1.3, -3.6], [56, -140, -0.7, 3.4], [-88, -7, 3.1, 3], [66, -7, 0.05, -3.4], [78, -74, -1.1, 4.2], [58, -24, -0.7, -3.6], [-86, -66, -2.0, 2.6], [-46, -6, 3.0, 3.4]]),
    coil:   tako(-20, -54, -0.36, 40, -72, [[-86, -112, -1.4, -3.6], [40, -140, -0.9, 3.4], [-98, -7, 3.1, 2.4], [58, -7, 0.05, -2.6], [34, -140, -2.0, -3.6], [66, -96, -1.7, -3.4], [-86, -96, -1.5, 2.6], [-56, -6, 3.0, 2.6]]),
    dash:   tako(6, -56, 0.02, 58, -66, [[-62, -124, -1.3, -3.6], [50, -136, -0.9, 3.4], [-92, -7, 3.1, 1.6], [66, -7, 0.05, -2.2], [66, -138, -1.4, -2.4], [74, -108, -1.5, -3], [-56, -124, -1.3, 2], [-60, -6, 3.0, 2]]),
    strike: tako(12, -54, 0.12, 60, -62, [[-60, -122, -1.3, -3.6], [42, -142, -1.0, 3.4], [-86, -7, 3.1, 1.6], [70, -7, 0.05, -2.2], [90, -112, -0.6, 2], [82, -104, -1.3, -2.6], [-36, -138, -1.1, 2], [-50, -6, 3.0, 2]]),
    follow: tako(12, -53, 0.14, 60, -62, [[-60, -120, -1.3, -3.6], [42, -140, -1.0, 3.4], [-86, -7, 3.1, 1.8], [70, -7, 0.05, -2.4], [90, -96, -0.4, 2.6], [82, -90, -1.1, -2.6], [-36, -132, -1.1, 2], [-50, -6, 3.0, 2]]),
    hit:    tako(-22, -58, -0.5, 36, -72, [[-98, -122, -1.7, -3.6], [36, -150, -1.3, 3.4], [-100, -14, 3.4, 2], [60, -20, -0.5, -2.4], [70, -112, -1.5, -2.6], [70, -58, -0.9, -2.8], [-96, -76, -2.0, 2.6], [-60, -10, 3.3, 2.6]]),
    win:    tako(-10, -64, -0.24, 48, -62, [[-74, -130, -1.3, -3.6], [62, -152, -0.8, 3.4], [-88, -7, 3.1, 3.2], [66, -7, 0.05, -3.6], [74, -110, -1.6, 4], [66, -58, -1.1, 4], [-84, -84, -1.7, 2.6], [-46, -6, 3.0, 3.6]]),
    fall:   tako(-34, -26, -0.1, 90, -110, [[-124, -7, 3.1, 1.2], [70, -8, 0.05, 0.5], [-108, -14, 3.0, -1.4], [92, -14, 0.05, -1.8], [78, -5, 0.05, -2.2], [40, -4, 0.1, 1], [-120, -5, 3.1, 2.2], [-70, -4, 3.0, 2.2]]),
  },
  draw(c, S) {
    const { r, P } = S, K = POSES.odako, t = this.t, over = this.state === "defeat", win = this.state === "win", atk = this.state === "attack" ? t : 0, hurt = this.state === "hit" && t < 0.4, idle = this.state === "idle";
    const red = P.robe, dark = "#c4242a", dim = "#a3202c", peach = P.skin, sink = over ? ramp(t, 0.12, 0.66) : 0, e2 = sink * sink, still = calm();
    const flop = over ? Math.sin(ramp(t, 0.66, 0.95) * Math.PI) * 0.09 : 0, tx = still ? S.B.gap : target(this, S), life = over ? 1 - sink : 1;
    c.save(); if (over) { c.rotate(-r.tilt); c.translate(0, -r.lift); }          // it does not topple, it runs out like soup
    const Q = over ? (() => { const o = {}, w = ramp(t, 0, 0.12); for (const k in K.fall) o[k] = lerp(lerp(num(K.idle[k], 0), num(K.hit[k], 0), w), K.fall[k], e2); return o; })() : r;
    const hx = Q.hx, hy = Q.hy, lean = Q.torso + (over ? 0 : wave(this, 1.3) * 0.02), puffed = still ? 0 : Math.sin(this.clock * 2.6);
    /* the three that hit, one after the other: flesh, flesh, sandal */
    const whip = (a, b) => (atk ? Math.min(ramp(atk, a, b) ** 2, 1 - ramp(atk, 0.46, 0.62)) : 0);
    const HIT = { 4: [whip(0.15, 0.215), [tx + 13, -96, 0.35, 4.6]], 5: [whip(0.21, 0.29), [tx + 6, -40, 0.1, -4.4]], 6: [whip(0.27, 0.35), [tx - 30, -166, 0.5, 1.5]] };
    const A = ARMS.map((m, i) => {
      let [x, y, a, q] = ["x", "y", "a", "q"].map((k) => num(Q[k + i], K.idle[k + i]));
      const ground = Math.abs(y) < 16, h = HIT[i], w = h ? h[0] : 0; if (w) { x = lerp(x, h[1][0], w); y = lerp(y, h[1][1] - r.lift, w); a = lerp(a, h[1][2], w); q = lerp(q, h[1][3], w); }
      const root = [hx + m.p[0] * (1 + e2 * 0.5), m.p[1] * (1 - e2 * 0.62) * (over ? 1 : -hy / 60)], N = 9, M = 7, amp = (ground ? 2.6 : 5.4) * life * (1 - w) * (atk ? 0.4 : 1), ph = i * 1.9;
      const pts = bend(root, lerp(m.a, m.z, e2), [x, y], a, N, 0.42, 0.45).map(([u, v], j) => { const e = j / (N - 1), s = wave(this, 2.3, ph - j * 0.5) * amp * e; return ground ? [u + s * 0.7, v - Math.abs(s) * 0.5 * Math.sin(e * 3.1)] : [u + s, v + wave(this, 2.3, ph + 1.2 - j * 0.5) * amp * e * 0.6]; });
      let d = a + wave(this, 2.3, ph - 6) * 0.12 * life, [u, v] = pts[N - 1], gx = 0, gy = 0; const turn = q + wave(this, 2.3, ph - 7) * 0.4 * life;
      for (let j = 1; j <= M; j++) { d += turn / M * (0.7 + j / M * 0.6); const l = m.l * (1.4 - j / M * 0.72); u += Math.cos(d) * l; v += Math.sin(d) * l; pts.push([u, v]); gx += u / M; gy += v / M; }
      const n = N + M, ws = pts.map((_, j) => m.w * Math.pow(1 - j / (n - 1), 0.78) + 1.1);
      return { m, i, T: tube(pts.map(([u, v], j) => [u, Math.min(v, -ws[j] - 0.5)]), ws), pts, ws, n, grip: [gx, gy], end: [u, v], d };
    });
    const arm = ({ m, T, pts, ws, n }) => {
      const s = m.s, base = m.far ? dim : red, under = m.far ? "#c98672" : peach;
      this.shape(c, loop(T(-1), T(1)), base); if (this.mode !== "ink") return;
      if (!m.far) this.flat(c, loop(T(s * -0.02), T(s)), dark); const U = T(s * 0.24); this.flat(c, loop(U, T(s)), under);
      if (!m.far) this.line(c, (([f0, ...rest]) => [f0, ...soft([f0, ...rest])])(T(s * -0.52).slice(2, 10)), "#ff9a80", 2.6);
      // suckers, seen at a slant: small ones to the tip
      const C = T(s * 0.64), spots = []; let run = 9;
      for (let j = 1; j < n - 1; j++) {
        const L = Math.hypot(C[j][0] - C[j - 1][0], C[j][1] - C[j - 1][1]), w = ws[j], step = w * (m.far ? 1 : 0.88) + 1.6; let k = 0;
        while (run + L - k >= step) { k += step - run; run = 0; const q = k / L; if (w > 3.2) spots.push([lerp(C[j - 1][0], C[j][0], q), lerp(C[j - 1][1], C[j][1], q), Math.atan2(pts[j][1] - pts[j - 1][1], pts[j][0] - pts[j - 1][0]), w]); }
        run += L - k;
      }
      const ink = m.far ? "#6b1420" : "#a3303a", rings = (u, v, list) => { c.beginPath(); for (const [x, y, a, w] of list) { c.moveTo(x + Math.cos(a) * w * u, y + Math.sin(a) * w * u); c.ellipse(x, y, w * u, w * v, a, 0, Math.PI * 2); } };
      rings(0.36, 0.27, spots); c.fillStyle = m.far ? "#e2ac90" : "#fff0dc"; c.fill(); c.strokeStyle = ink; c.lineWidth = 1.5; c.stroke();
      rings(0.13, 0.1, spots.filter((q) => q[3] > 4.6)); c.fillStyle = ink; c.fill();
      if (!m.far) { const B = T(s * -0.45); for (const j of [2, 5, 7]) dot(this, c, B[j][0], B[j][1], ws[j] * 0.17, dark); }
    };
    /* what it has collected */
    const U = A[0], L = A[1], swing = wave(this, 1.9) * 0.12 + (atk ? Math.sin(atk * 14) * 0.2 : 0);
    if (over) { const e = ramp(t, 0.12, 0.7), q = e * e; umbrella(this, c, lerp(U.grip[0], -118, e), lerp(U.grip[1] - 48, -26, q), lerp(-0.2, -2.45, e)); lantern(this, c, lerp(L.grip[0], 98, e), lerp(L.grip[1], -20, q), lerp(0, 1.5, e), 1 - ramp(t, 0.55, 0.62)); }
    else { const a = 0.4 + lean * 0.4 + wave(this, 2.3, 2) * 0.03; umbrella(this, c, U.grip[0] + Math.sin(a) * 47, U.grip[1] - Math.cos(a) * 47, a); lantern(this, c, L.grip[0], L.grip[1] + 3, swing, 1); }
    for (const i of [2, 3, 0, 1]) arm(A[i]);
    this.at(c, hx, 0, 0, () => { c.scale(1 + e2 * 0.55, 1 - e2 * 0.45); this.shape(c, [[-26, -44], [-34, -14, -28, -3], [0, 2, 28, -3], [34, -14, 26, -44]], "#6e1424"); });
    { const b = A[6]; if (!over) sandal(this, c, b.grip[0] + Math.cos(b.d - 0.4) * 9, b.grip[1] + Math.sin(b.d - 0.4) * 9, lerp(-1.75, 0.6, HIT[6][0]) + wave(this, 2.3, 4) * 0.08, 1); arm(b); }
    arm(A[7]); arm(A[5]); arm(A[4]);
    /* the head: a sack that leans back, pinched by the headband */
    this.at(c, hx, hy, 0, () => {
      c.scale(1 + e2 * 0.42 + flop, 1 - e2 * 0.42 - flop); c.rotate(lean); c.scale(1 + puffed * 0.012 * life, 1 - puffed * 0.012 * life);
      const skull = [[-28, 24], [-41, 8, -33, -14], [-57, -38, -47, -64], [-34, -94, 2, -94], [38, -92, 45, -58], [48, -34, 35, -14], [44, 6, 34, 22], [4, 36, -28, 24]];
      this.shape(c, skull, this.cel(26, -86, -34, 6, red, dark, 0.56), 4.4);
      this.flat(c, [[20, -84], [38, -76, 40, -54], [40, -40, 34, -30], [35, -50, 32, -62], [28, -78, 14, -84]], "#ff9a80"); this.flat(c, [[4, -88], [10, -88, 12, -84], [6, -82, 2, -84]], "#ff9a80");
      for (const [x, y, q] of [[-30, -62, 5], [-18, -76, 3.4], [-34, -44, 3], [-10, -58, 6], [6, -70, 3], [-20, -40, 4], [10, -42, 2.6]]) dot(this, c, x, y, q, "#a81a26");
      this.line(c, [[-27, 10], [-20, 18, -10, 20]], "#a81a26", 2.2);
      // twisted headband, knotted over the brow
      const band = [[-38, -24], [2, -9, 39, -25], [40, -13], [2, 4, -39, -11]];
      this.shape(c, [[12, -18], [4, -36], [13, -33], [19, -19]], "#fff1d2", 3.4); this.shape(c, [[18, -18], [30, -36], [33, -26], [24, -15]], "#fff1d2", 3.4); this.line(c, [[7.4, -33], [15, -20]], "#1f8fa6", 2.4); this.line(c, [[29, -31], [21, -19]], "#1f8fa6", 2.4);
      this.shape(c, band, this.cel(-38, 0, 40, 0, "#cbb8a4", "#fff1d2", 0.34), 3.8);
      for (const [x, y] of [[-32, -16], [-22, -12], [-11, -9], [0, -7.6], [31, -14]]) this.line(c, [[x - 3, y + 4.6], [x + 3.4, y - 5]], "#1f8fa6", 3.6);
      this.shape(c, [[10, -20], [17, -23, 24, -20], [26, -12, 22, -6], [15, -4, 10, -8], [7, -14, 10, -20]], "#fff1d2", 3.4); this.line(c, [[12, -9], [21, -18]], "#1f8fa6", 3);
      /* eyes on two bumps, the far one at the edge; a slit across, heavy lids */
      const wide = atk > 0.05 && atk < 0.6, blink = !still && idle && this.clock % 4.3 < 0.14;
      const eye = (x, y, R, near) => {
        if (near) { dot(this, c, x, y, R + 5, red); this.line(c, [[x - R - 3, y + R * 0.6], [x - 2, y + R * 1.75, x + R + 2, y + R * 0.7]], "#8f1622", 2.4); }
        else { this.ball(c, x, y, R + 4.6, red, 4.2); this.flat(c, [[x - 18, y - 13], [x + 2, y - 13], [x - 1, y + 13], [x - 18, y + 14]], red); }
        if (this.mode !== "ink") return;
        this.ball(c, x, y, R, over && t > 0.3 ? "#fff1d2" : "#ffd23f", 3);
        if (hurt || (over && t > 0.3)) { const q = R * 0.56; this.line(c, [[x - q, y - q], [x + q, y + q]], INK, 3.4); this.line(c, [[x + q, y - q], [x - q, y + q]], INK, 3.4); return; }
        this.flat(c, [[x - R, y + 1], [x, y + R * 0.6, x + R, y + 1], [x + R * 0.7, y + R * 0.96, x, y + R * 0.98], [x - R * 0.7, y + R * 0.96, x - R, y + 1]], "#f09a1e");
        const px = x + R * 0.14, w = R * (wide ? 0.5 : 0.66), h = R * (wide ? 0.24 : 0.22), py = y + R * 0.2;
        this.shape(c, [[px - w, py - h], [px, py - h * 0.4, px + w, py - h], [px + w * 1.12, py, px + w, py + h], [px, py + h * 1.4, px - w, py + h], [px - w * 1.12, py, px - w, py - h]], INK, 1.6); dot(this, c, px + w * 0.5, py - h * 0.9, R * 0.16, "#fff");
        const cover = blink ? 1 : wide ? 0.2 : win ? 0.56 : 0.44, tilt = wide ? (near ? 0.34 : -0.3) : near ? 0.1 : -0.08, H = Math.acos(1 - 2 * cover);
        c.beginPath(); c.arc(x, y, R + 0.6, -Math.PI / 2 - H + tilt, -Math.PI / 2 + H + tilt); c.closePath(); c.fillStyle = near ? dark : "#a81a26"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke();
      };
      eye(31, 0, 8.4, false); eye(4, 4, 12, true);
      // funnel
      const pout = atk > 0.17 && atk < 0.42 ? 1.3 : hurt ? 1.16 : 1 + wave(this, 2.6, 1) * 0.05 * life;
      this.at(c, 25, 17, 0.2, () => { c.scale(pout, 0.92 + pout * 0.08);
        this.shape(c, [[-7, -8], [8, -8, 17, -9], [21, 0, 17, 10], [6, 9, -7, 10], [-12, 1, -7, -8]], this.cel(0, -9, 0, 10, red, dark, 0.56), 3.8);
        c.beginPath(); c.ellipse(18, 0.4, 5, 10.6, 0, 0, Math.PI * 2); this.shape(c, null, "#ff8a70", 3.6); if (this.mode === "ink") { c.beginPath(); c.ellipse(18.8, 0.4, 2.5, 6.6, 0, 0, Math.PI * 2); c.fillStyle = "#3a0a1a"; c.fill(); }
        this.line(c, [[2, -8], [4.6, 0, 2, 9]], "#a81a26", 2); });
    });
    if (over) { const q = ramp(t, 0.5, 0.86); if (q > 0) sandal(this, c, hx - 8, lerp(-230, -84, q * q), 0.08 + (1 - q) * 5, 1.1); }      // its own booty comes last
    if (this.mode === "ink" && !still) {
      if (idle || win) for (let i = 0; i < 4; i++) {                              // rain runs off the umbrella
        const p = (this.clock * 0.8 + i * 0.27) % 1, x = U.grip[0] + [-34, 48, 6, 30][i], y = U.grip[1] - [34, 48, 40, 44][i] + p * p * 90; c.globalAlpha = this.alpha * (1 - p) * 0.9; this.line(c, [[x, y - 6], [x, y]], "#d6ecff", 2.6); c.globalAlpha = this.alpha;
      }
      if (atk > 0.2 && atk < 0.6) {                                               // ink
        const q = ramp(atk, 0.2, 0.27), fade = 1 - ramp(atk, 0.42, 0.6), m = [hx + 45 * Math.cos(lean) - 21 * Math.sin(lean), hy + 45 * Math.sin(lean) + 21 * Math.cos(lean)], X = tx - 6, Y = -72, a = Math.atan2(Y - m[1], X - m[0]), D = Math.hypot(X - m[0], Y - m[1]) * q;
        c.globalAlpha = this.alpha * fade;
        this.at(c, m[0], m[1], a, () => this.flat(c, [[0, -4], [D * 0.5, -5, D * 0.86, -9 - D * 0.04], [D + 8, -13, D + 10, 1], [D + 6, 13, D * 0.84, 10], [D * 0.5, 4, 0, 4]], "#1b1230"));
        const p = [], R = 16 + ramp(atk, 0.24, 0.32) * 16; for (let i = 0; i < 18; i++) { const u = i / 18 * Math.PI * 2, d = i % 2 ? R * 0.62 : R * (1 + (i * 7 % 5) * 0.12); p.push([X + 4 + Math.cos(u) * d, Y + Math.sin(u) * d]); }
        if (q === 1) { this.flat(c, [p[0], ...soft(p)], "#1b1230"); this.line(c, [[X - 6, Y - 12], [X + 2, Y - 18, X + 12, Y - 13]], "#6a5aa8", 3); }
        const z = ramp(atk, 0.25, 0.6); for (const [u, v, k] of [[-2.7, 40, 5], [-2, 52, 4], [-1.2, 46, 5.4], [-0.5, 54, 3.6], [0.5, 40, 4.4], [2.5, 34, 3.6]]) if (z) dot(this, c, X + Math.cos(u) * (18 + v * z), Y + Math.sin(u) * (18 + v * z) + z * z * 40, k * (1.2 - z * 0.5), "#1b1230");
        c.globalAlpha = this.alpha;
        for (const [when, x, y] of [[0.215, tx - 16, -96], [0.29, tx - 14, -44], [0.35, tx - 4, -140]]) { const k = ramp(atk, when, when + 0.13); if (k > 0 && k < 1) for (let i = 0; i < 6; i++) { const u = i * 1.05 + 0.3, d = 14 + k * 22; this.line(c, [[x + Math.cos(u) * d, y + Math.sin(u) * d], [x + Math.cos(u) * (d + 12 * (1 - k)), y + Math.sin(u) * (d + 12 * (1 - k))]], "#fff4c9", 3.4); } }
      }
    }
    c.restore();
  },
});
}
