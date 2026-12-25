/* ============================================================
   Kanji Duel — more N5 enemies: Dango (three brothers on one skewer), Bunbuku (the dancing tea kettle)
   Both carry extra numbers in their poses and fall in the ground's own frame, not in the tilted one.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const oval = (f, c, x, y, w, h, a, fill, ink) => { c.beginPath(); c.ellipse(x, y, w, h, a, 0, Math.PI * 2); if (ink) f.shape(c, null, fill, ink); else f.flat(c, null, fill); };
/* a soft tapering shape along a row of points; w = half widths */
const along = (pts, w) => {
  const L = [], R = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w[j], ny = (b[0] - a[0]) / d * w[j];
    L.push([pts[j][0] + nx, pts[j][1] + ny]); R.push([pts[j][0] - nx, pts[j][1] - ny]);
  }
  return { L, R };
};
const soft = (list) => list.slice(1).map((p, j) => (j === list.length - 2 ? p : [p[0], p[1], (p[0] + list[j + 2][0]) / 2, (p[1] + list[j + 2][1]) / 2]));
/* a round cloud of steam or dust that swells and then shrinks away; e = 0-1 */
const puff = (f, c, x, y, rad, e, col, dark) => {
  if (f.mode !== "ink" || e <= 0 || e >= 1) return;
  rad *= Math.min(1, (1 - e) * 2.4);
  for (const [k, fill] of [[1.16, dark], [1, col]]) for (const [dx, dy, q] of [[0, 0, 1], [-0.9, 0.25, 0.7], [0.85, 0.3, 0.66], [0.2, -0.75, 0.66]]) { c.beginPath(); c.arc(x + dx * rad, y + dy * rad, rad * q * k, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
};
/* the frame of the ground: undoes the engine's own way of falling over */
const ground = (f, c, r, draw) => { c.save(); c.rotate(-r.tilt); c.translate(-f.offset(r), -r.lift); draw(); c.restore(); };
/* a swing that dies away */
const ring = (t, speed, fade) => (calm() || t < 0 ? 0 : Math.sin(t * speed) * Math.exp(-t * fade));

/* ===== Dango: three brothers, one skewer =====
   The numbers of a pose mean here: h = middle of the green one, torso = lean of the skewer, bend = its curve, gap = distance between the brothers,
   sq = squash along the skewer, slip = how far they have slid up from the grip, w and o = hands seen from the white one,
   q0-q2 = where green, white and pink turn their faces against the skewer */
const ROUND = [33, 31, 30], SKEWER = 198, GRIP = 50;
const DANGO = { green: "#a9d468", white: "#fff5e6", pink: "#ff93b3", greenDim: "#669a41", whiteDim: "#d3bfc4", pinkDim: "#d5557f", sauce: "#a4551b", sauceDim: "#6d3010", gloss: "#f3b25c" };
/* sweet sauce poured over the top; drips = [x, length] from right to left */
const sauce = (f, c, R, y, drips) => {
  if (f.mode !== "ink") return;
  const q = R - 1.6, a = Math.asin(-y / q), edge = q * Math.cos(a);
  c.beginPath(); c.arc(0, 0, q, Math.PI + a, -a);
  c.lineTo(edge, y);
  let from = edge;
  for (const [dx, len, w] of drips) {
    c.quadraticCurveTo((from + dx + w) / 2, y - 5, dx + w, y + 2); c.lineTo(dx + w, y + len - w); c.arc(dx, y + len - w, w, 0, Math.PI); c.lineTo(dx - w, y + 2); from = dx - w;
  }
  c.quadraticCurveTo((from - edge) / 2, y - 5, -edge, y); c.closePath();
  c.fillStyle = DANGO.sauce; c.fill(); c.strokeStyle = DANGO.sauceDim; c.lineWidth = 2.4; c.stroke();
  for (const [dx, len, w] of drips) f.line(c, [[dx + w * 0.3, y + 2], [dx + w * 0.3, y + len - w - 1]], DANGO.gloss, 1.8);
};
defineFoe({
  id: "dango", level: "n5", temper: "steady", name: "団子", sub: "DANGO · THE THREE BROTHERS", call: "IT", size: 1.02,
  intro: "“Dumplings over blossoms,” says the proverb. The top brother quotes it daily, the middle one sleeps through it, the bottom one carries them both.",
  colors: { foe: "#ff8fb0", deep: "#8c2f55", glow: "#ffe3ec", slab: "#4d6f2c", under: "#a9d468", name: "#fff5e6" },
  palette: { robe: "#ff93b3", trim: "#fff5e6", skin: "#fff5e6", helm: "#669a41", crest: "#a9d468", cloth: "#d8343f" },
  crest: [
    { fill: "#e6bd72", stroke: "#140d1c", "stroke-width": "3", d: "M46 10 50-27 54 10Z" },
    { fill: "#a9d468", stroke: "#140d1c", "stroke-width": "3.4", d: "M50 62A29 27 0 1 0 50 116 29 27 0 1 0 50 62Z" },
    { fill: "#fff5e6", stroke: "#140d1c", "stroke-width": "3.4", d: "M50 32A31 27 0 1 0 50 86 31 27 0 1 0 50 32Z" },
    { fill: "#d3bfc4", d: "M34 37Q14 52 26 72 38 86 50 84 30 70 34 37Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "3.6", "stroke-linecap": "round", d: "M31 63Q38 69 45 63M57 63Q63 69 69 63" },
    { fill: "#8fd6ee", stroke: "#140d1c", "stroke-width": "2.4", d: "M62 66A8 8 0 1 0 62 82 8 8 0 1 0 62 66Z" },
    { fill: "#ff93b3", stroke: "#140d1c", "stroke-width": "3.6", d: "M50-13A35 33 0 1 0 50 53 35 33 0 1 0 50-13Z" },
    { fill: "#d5557f", d: "M30-5Q8 14 22 38 34 52 50 51 24 34 30-5Z" },
    { fill: "#a4551b", d: "M26-1Q50-22 74-1L70 4H30Z" },
    { fill: "#fff5e6", stroke: "#140d1c", "stroke-width": "2.8", d: "M20 1Q50-6 80 1L84 11Q50 3 16 11ZM17 6 2-4 4 8-4 16 16 11Z" },
    { fill: "#d8343f", d: "M32-1 40-2 36 6 28 7ZM50-3 58-2 55 5 47 5ZM68-1 75 0 74 8 66 6Z" },
    { fill: "#fff", stroke: "#140d1c", "stroke-width": "2.8", d: "M40 14A8.6 8.6 0 1 0 40 31.2 8.6 8.6 0 1 0 40 14ZM66 15A7.4 7.4 0 1 0 66 29.8 7.4 7.4 0 1 0 66 15Z" },
    { fill: "#140d1c", d: "M43 19A4 4 0 1 0 43 27 4 4 0 1 0 43 19ZM64 19A3.6 3.6 0 1 0 64 26.2 3.6 3.6 0 1 0 64 19ZM26 10 51 18 50 23 27 16ZM78 10 56 18 57 23 77 16Z" },
    { fill: "#7d1020", stroke: "#140d1c", "stroke-width": "2.6", d: "M38 36Q54 31 68 35 66 47 53 47 41 46 38 36Z" },
    { fill: "#fff", d: "M46 35.4H54V40H46Z" },
  ],
  build: { leg: [13, 13], arm: [15, 15], spine: 40, neck: 0, chains: [], gap: 155, size: 1, hop: 26 },
  poses: {
    idle:   more(pose(-8, -47, 0.03, 0, 31, 31, 0, 12, 0, -26, 0, -33, 31), { bend: 0.02, gap: 50, sq: 0.03, slip: 0, q0: 0, q1: 0, q2: 0 }),
    coil:   more(pose(-18, -40, -0.42, 0, 36, -10, 0, 6, 0, -42, 0, -38, -8), { bend: -0.12, gap: 36, sq: 0.2, slip: -6, q0: 0.3, q1: 0.3, q2: 0.42 }),
    dash:   more(pose(-6, -54, 0.7, 0, 24, -24, 0, 18, -12, -38, -16, -36, -20), { bend: 0.1, gap: 38, sq: 0.1, slip: 0, q0: -0.45, q1: -0.5, q2: -0.5 }),
    strike: more(pose(2, -56, 1.16, 0, 26, -26, 0, 28, 0, -36, -4, -28, -30), { bend: 0.12, gap: 60, sq: -0.06, slip: 0, q0: -0.95, q1: -1, q2: -1.05 }),
    follow: more(pose(4, -52, 1.06, 0, 32, -14, 0, 30, 0, -34, 0, -34, -20), { bend: 0.06, gap: 47, sq: 0.1, slip: 6, q0: -0.85, q1: -0.8, q2: -0.8 }),
    hit:    more(pose(-16, -46, -0.24, 0, 38, -14, 0, 12, -10, -34, 0, -36, -18), { bend: -0.5, gap: 53, sq: -0.02, slip: 0, q0: 0.1, q1: -0.1, q2: -0.2 }),
    win:    more(pose(-6, -48, 0, 0, 32, -28, 0, 14, 0, -28, 0, -34, -26), { bend: 0, gap: 52, sq: 0, slip: 0, q0: 0, q1: 0, q2: -0.08 }),
    fall:   more(pose(-6, -44, -0.3, 0, 30, 20, 0, 30, 0, -22, 0, -30, 20), { bend: -0.3, gap: 50, sq: 0, slip: 0, q0: 0, q1: 0, q2: 0 }),
  },
  draw(c, S) {
    const falls = this.state === "defeat", t = this.t, r = { ...(falls && t > 0.1 ? this.rig(0.1) : S.r) }, B = S.B, D = DANGO, act = this.state === "attack", hurt = this.state === "hit" || falls, win = this.state === "win";
    for (const [k, v] of [["bend", 0], ["gap", 50], ["sq", 0], ["slip", 0], ["q0", 0], ["q1", 0], ["q2", 0]]) r[k] = num(r[k], v);
    // each brother follows the one below a moment later
    const late = [0, 0.05, 0.1], wob = late.map((d, i) => (act ? (t > 0.24 ? ring(t - 0.24 - d, 24, 6) * 0.22 : 0) : this.state === "hit" ? ring(t - d, 26, 5) * 0.3 : win ? wave(this, 7, -i * 0.8) * 0.09 : falls ? 0 : wave(this, 2.1, -i * 1.1) * 0.05 + wave(this, 1.3, -i * 0.9) * 0.03));
    const pump = late.map((d, i) => (act ? (t > 0.24 ? ring(t - 0.24 - d, 30, 7) * 0.16 : 0) : win ? wave(this, 7, -i * 0.7) * 0.07 : falls ? 0 : wave(this, 2.6, -i * 0.9) * 0.022));
    if (win && !calm()) r.hy -= Math.max(0, wave(this, 7)) * 9;
    r.gap *= 1 - (pump[0] + pump[1]) * 0.5; if (!falls) r.torso += wob[0] * 0.25; r.bend += wob[2] * 0.5;
    const dir = [Math.sin(r.torso), -Math.cos(r.torso)], side = [Math.cos(r.torso), Math.sin(r.torso)];
    const on = (s) => { const b = s > 0 ? r.bend * s * s / 200 : 0; return [r.hx + dir[0] * s + side[0] * b, r.hy + dir[1] * s + side[1] * b]; };
    const lean = (s) => r.torso + Math.atan(r.bend * s / 100), q = [r.q0, r.q1, r.q2];
    const men = [0, 1, 2].map((i) => { const p = on(i * r.gap), a = lean(i * r.gap); return { x: p[0], y: p[1], a, face: a + q[i] + wob[i], sq: r.sq + pump[i] }; });
    let stick = Array.from({ length: 8 }, (_, i) => on(-GRIP - r.slip + SKEWER * i / 7));
    // off the skewer: three thuds in a row, and the skewer last
    const down = (delay, long) => clamp((t - 0.12 - delay) / long, 0, 1), off = this.offset(r);
    if (falls) {
      const e = down(0.14, 0.46), y0 = r.hy, a = lerp(r.torso, -Math.PI / 2, e * e), m = [lerp(off + on(50)[0], -46, e), lerp(y0 - 48, 1.5, e * e) - Math.sin(e * Math.PI) * 34];
      if (e > 0) stick = stick.map((_, i) => { const s = SKEWER * (i / 7 - 0.5); return [m[0] + Math.sin(a) * s, m[1] - Math.cos(a) * s]; }); else stick = stick.map((p) => [p[0] + off, p[1]]);
      [[4, -0.42, 0, 0.3], [-61, 0.62, 0.03, 0.34], [-124, -Math.PI * 2 - 0.45, 0.05, 0.42]].forEach(([x, turn, delay, long], i) => {
        const M = men[i], f = down(delay, long), after = t - 0.12 - delay - long, hop = after > 0 && !calm() ? Math.abs(Math.sin(after * 15)) * 15 * Math.exp(-after * 8) * (after < 0.42 ? 1 : 0) : 0, flat = after > 0 ? 0.09 + ring(after, 30, 7) * 0.14 : 0;
        M.x = lerp(M.x + off, x, f); M.y = lerp(M.y, 1.5 - ROUND[i] * (1 - flat), f * f) - hop; M.face = lerp(M.face, turn, f); M.a = lerp(M.a, 0, f); M.sq = lerp(M.sq, flat, f);
      });
    }
    const shut = !calm() && this.clock % 3.7 < 0.13;
    /* one brother: ball, then whatever is on it; squashed along the skewer, turned as he likes */
    const brother = (i, light, dark, face) => {
      const M = men[i], R = ROUND[i];
      this.at(c, M.x, M.y, M.a, () => {
        c.scale(1 + M.sq, 1 - M.sq); c.rotate(-M.a);
        oval(this, c, 0, 0, R, R, 0, this.cel(-R, 12, R, -12, dark, light, 0.3), 4.6);
        c.rotate(M.face); face(R);
      });
    };
    const brow = (x0, y0, x1, y1, w = 4.4) => this.line(c, [[x0, y0], [x1, y1]], INK, w);
    const eye = (x, y, w, h, dx, dy, p) => { oval(this, c, x, y, w, h, 0, "#fffdf6", 3); oval(this, c, x + dx, y + dy, p, p, 0, INK); oval(this, c, x + dx + 1, y + dy - 1.4, 1.2, 1.2, 0, "#fff"); };
    const ouch = (y = -2) => { if (falls && t > 0.3) { cross(this, c, -8, y, 4.6, INK, 3.6); cross(this, c, 14, y, 4, INK, 3.4); } else { this.line(c, [[-13, y - 5], [-3, y], [-13, y + 5]], INK, 3.6); this.line(c, [[18, y - 5], [10, y], [18, y + 5]], INK, 3.4); } };
    const draws = () => {
      const leg = (x, fx, fy, col, k) => {
        const M = men[0], e = falls ? down(0, 0.3) : 0, hip = [M.x + lerp(x, 21 + k * 3, e), M.y + lerp(22, 19 + k * 3, e)], to = [lerp(fx + (falls ? off : 0), M.x + 44 + k * 7, e), lerp(fy - 7, -9 - (k ? 0 : 5), e)];
        const d = Math.hypot(to[0] - hip[0], to[1] - hip[1]) || 1, a = between(hip, to, Math.min(1, 27 / d)), kn = joint(hip[0], hip[1], a[0], a[1], B.leg[0], B.leg[1], -1);
        this.limb(c, hip, kn, 8.6, 8, col); this.limb(c, kn, a, 8, 7.4, col);
        this.at(c, a[0], a[1], -0.9 * e, () => { this.shape(c, [[-8, -2], [-11, 7], [15, 7], [18, -3, 6, -5], [0, -8, -8, -2]], col, 3.8); this.line(c, [[-9, 6.4], [14, 6.4]], "#e6bd72", 3); this.line(c, [[4, -4], [8, 5]], D.pinkDim, 2.4); });
      };
      const arm = (x, to, col) => {
        const M = men[1], sh = [M.x + x, M.y + 5], e = falls ? down(0.03, 0.34) : 0, swing = !act && !hurt && !win ? wave(this, 2.1, -1.6) * 3 : 0, goal = [M.x + lerp(to[0] + swing, x * 0.7 - 10, e), Math.min(M.y + lerp(to[1], 23, e), -6)], d = Math.hypot(goal[0] - sh[0], goal[1] - sh[1]) || 1, h = between(sh, goal, Math.min(1, 29 / d)), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], x > 0 ? 1 : -1);
        this.limb(c, sh, el, 7, 6.6, col); this.limb(c, el, h, 6.8, 6.2, col); this.ball(c, h[0], h[1], 7.8, col, 3.8);
        const a = Math.atan2(h[1] - el[1], h[0] - el[0]); this.at(c, h[0], h[1], a, () => this.line(c, [[2, 0], [7, 0]], "#a58c98", 1.8));
      };
      const skewer = () => {
        const w = stick.map((_, i) => (i === 7 ? 0.6 : i === 6 ? 3 : 3.5)), T = along(stick, w), back = T.R.slice().reverse();
        this.shape(c, [T.L[0], ...soft(T.L), back[0], ...soft(back)], "#e6bd72", 4); this.line(c, [stick[0], ...soft(stick.slice(0, 7))], "#fbe3a6", 2);
        this.line(c, [between(T.L[0], T.L[1], 0.28), between(T.R[0], T.R[1], 0.28)], "#9a6a2c", 2.4);
      };
      const loose = falls && down(0.14, 0.46) > 0.55;
      if (!loose) skewer();
      const sits = down(0, 0.3) > 0.45 && falls, legs = () => { leg(-12, r.bx, r.by, D.greenDim, 0); leg(12, r.fx, r.fy, "#8cbc52", 1); };
      if (!sits) legs();
      brother(0, D.green, D.greenDim, (R) => {
        for (const [x, y] of [[-20, 12], [-14, 19], [22, 14], [-24, 1], [24, 4], [2, 26]]) oval(this, c, x, y, 1.5, 1.5, 0, "#5c8c3a");
        sauce(this, c, R, -17, [[20, 9, 3.4], [-19, 19 + wave(this, 1.4) * 2.5, 3.8]]);
        // the one who carries the others
        if (hurt) { ouch(-1); this.shape(c, [[-4, 14], [5, 8, 14, 14], [12, 19, -2, 19, -4, 14]].map((p) => p.slice(0, 4)), "#7d1020", 2.8); return; }
        if (shut) { this.line(c, [[-12, -1], [-3, 0]], INK, 3); this.line(c, [[11, 0], [19, -1]], INK, 3); } else { eye(-7, -1, 6.4, 5.6, 1.6, -1.6, 2.8); eye(15, -1, 5.2, 5, 1, -1.6, 2.5); }
        this.shape(c, [[-18, -10], [-4, -10, 4, -4], [12, -9, 23, -9], [22, -4], [11, -3, 4, 1], [-4, -4, -17, -4]], "#3f6627", 2.6);
        oval(this, c, -18, 7, 4.6, 3, 0, "#e88f62"); oval(this, c, 23, 7, 3.4, 2.8, 0, "#e88f62");
        if (act) { this.shape(c, [[-6, 10], [6, 7, 18, 10], [18, 19], [6, 22, -6, 19]], "#fffdf6", 3); this.line(c, [[-6, 14.6], [6, 15.6, 18, 14.6]], INK, 2); for (const x of [0, 6, 12]) this.line(c, [[x, 9], [x, 20]], INK, 1.7); }
        else if (win) { this.line(c, [[-5, 13], [6, 20, 17, 10]], INK, 3.6); this.line(c, [[15, 8], [19, 11]], INK, 2.6); }
        else { this.line(c, [[-6, 17], [5, 7, 16, 16]], INK, 3.8); this.line(c, [[2, 21], [6, 20, 10, 21]], "#5c8c3a", 2.2); }
      });
      if (sits) legs();
      arm(24, [r.wx, r.wy], "#e2d0d0");
      brother(1, D.white, D.whiteDim, (R) => {
        sauce(this, c, R, -16, [[-3, 7, 3], [-21, 17, 3.6]]);
        oval(this, c, -16, 8, 5.4, 3.6, 0, "#ffb3bd"); oval(this, c, 22, 8, 4, 3.4, 0, "#ffb3bd");
        if (hurt) { ouch(-1); this.shape(c, [[-1, 12], [5, 7, 12, 12], [11, 21, 5, 21], [-1, 20, -1, 12]], "#7d1020", 2.6); return; }
        if (act && t > 0.05) {                                        // wide awake for once
          eye(-7, -3, 8.6, 9.6, 1, 0, 2.6); eye(15, -3, 7, 8.6, 1, 0, 2.4);
          this.shape(c, [[-3, 11], [2, 7, 6, 11], [11, 7, 15, 11], [14, 21, 6, 20], [-2, 21, -3, 11]], "#7d1020", 2.8); return;
        }
        this.line(c, [[-14, -1], [-7, 6, 0, -1]], INK, 3.4); this.line(c, [[10, -2], [15, 4, 20, -2]], INK, 3.2);
        this.line(c, [[-13, -9], [-7, -11, -2, -9]], "#a58c98", 2.4); this.line(c, [[11, -9], [15, -11, 19, -9]], "#a58c98", 2.4);
        oval(this, c, 2, 15, 3.8, 3.2, 0, "#7d1020", 2.4);
        const b = 6.6 + wave(this, 2.1) * 2.6;                         // breathes in and out with him
        oval(this, c, 9 + b * 0.8, 9 + b * 0.6, b, b, 0, "#a5def2", 2.6); oval(this, c, 9 + b, 9 + b * 0.2, b * 0.28, b * 0.28, 0, "#fff");
      });
      arm(-24, [r.ox, r.oy], D.white);
      brother(2, D.pink, D.pinkDim, (R) => {
        sauce(this, c, R, -17, [[-22, 5, 2]]);
        // twisted headband with its knot at the back
        const flap = wave(this, 3.1) * 2.5;
        this.shape(c, [[-27, -13], [-40, -26 + flap, -47, -20 + flap], [-41, -14, -29, -9]], "#fff5e6", 3); this.shape(c, [[-27, -12], [-42, -9 + flap, -46, 0 + flap], [-37, 0, -27, -7]], "#fff5e6", 3);
        this.shape(c, [[-29, -15], [0, -23, 28, -16], [31, -12, 29, -8], [0, -15, -29, -7], [-33, -11, -29, -15]], "#fff5e6", 3.2);
        for (const x of [-20, -7, 6, 19]) this.flat(c, [[x, -17.4 - (20 - Math.abs(x)) * 0.09], [x + 6, -17.6 - (20 - Math.abs(x)) * 0.09], [x + 2, -10.4 - (20 - Math.abs(x)) * 0.09], [x - 4, -10 - (20 - Math.abs(x)) * 0.09]], "#d8343f");
        oval(this, c, -17, 9, 5, 3.4, 0, "#ef4f7e"); oval(this, c, 23, 9, 3.6, 3.2, 0, "#ef4f7e");
        if (hurt) { ouch(0); this.shape(c, [[-4, 13], [5, 6, 15, 13], [14, 22, 5, 21], [-4, 22, -4, 13]], "#7d1020", 2.8); return; }
        if (win) {
          this.line(c, [[-14, 2], [-7, -7, 0, 2]], INK, 3.6); this.line(c, [[10, 2], [15, -6, 20, 2]], INK, 3.4);
          this.shape(c, [[-7, 8], [6, 10, 20, 7], [19, 23, 7, 23], [-6, 23, -7, 8]], "#7d1020", 3); this.flat(c, [[-4, 9.6], [7, 11, 17, 9], [16, 12.6], [-3, 13]], "#fff"); this.flat(c, [[1, 20], [7, 14, 14, 19], [8, 22.6, 1, 20]], "#ff7f86"); return;
        }
        if (shut) { this.line(c, [[-13, 0], [-2, 1]], INK, 3.2); this.line(c, [[11, 1], [20, 0]], INK, 3.2); } else { eye(-7, 0, 7.4, 7, 2.6, 0.6, 3.3); eye(15, 0, 5.8, 6.4, 1.8, 0.6, 2.9); }
        brow(-17, -9, 2, -3, 4.8); brow(23, -8, 9, -3, 4.4);
        if (act) { this.shape(c, [[-6, 11], [7, 6, 20, 10], [21, 25, 8, 25], [-6, 25, -6, 11]], "#7d1020", 3); this.flat(c, [[-3.4, 11], [7, 7.6, 17.6, 10.4], [17, 13.6], [-3, 14]], "#fff"); }
        else { this.shape(c, [[-4, 12], [8, 8, 19, 10], [19, 20, 9, 20], [-1, 21, -4, 12]], "#7d1020", 2.8); this.flat(c, [[0, 11.4], [6, 10], [6, 14.4], [1, 15]], "#fff"); }
      });
      if (loose) skewer();
    };
    if (falls) ground(this, c, S.r, draws); else draws();
    if (this.mode !== "ink" || calm()) return;
    if (!hurt && !act && !win) {                                       // one drop at a time
      const e = this.clock % 2.6 / 0.55, M = men[0]; if (e < 1) oval(this, c, M.x - 21, Math.min(M.y + 8 + e * e * 40, -3), 2.6, 3.8, 0, D.sauce);
    }
    if (win) for (let i = 0; i < 7; i++) {                             // blossoms after all
      const e = (this.clock * 0.32 + i * 0.37) % 1, x = -70 + (i * 47) % 150 + Math.sin(e * 7 + i) * 12; c.globalAlpha = this.alpha * Math.min(1, e * 6, (1 - e) * 5);
      this.at(c, x, -205 + e * 195, e * 8 + i, () => this.flat(c, [[-5, 0], [-2, -5, 4, -3], [3, 0], [4, 3], [-2, 5, -5, 0]], i % 2 ? "#ffd3df" : "#fff0f3")); c.globalAlpha = this.alpha;
    }
    if (act && t > 0.21 && t < 0.55) {
      const e = (t - 0.21) / 0.34, go = this.offset({ ...r, dash: 1, px: 0 }) - this.offset(r), x = 158 + go, y = -96;
      for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.74, d0 = 13 + e * 28, d1 = d0 + 16 * (1 - e); this.line(c, [[x + Math.cos(a) * d0, y + Math.sin(a) * d0], [x + Math.cos(a) * d1, y + Math.sin(a) * d1]], i % 2 ? "#fff3d6" : "#ffd45a", 4.4 * (1 - e) + 0.6); }
      for (const [vx, vy, s] of [[-30, -70, 4], [16, -84, 3.2], [34, -40, 3]]) oval(this, c, x + 2 + vx * e, y + vy * e + 90 * e * e, s, s, 0, D.sauce);
      for (const [dx, k] of [[-52, 9], [-34, 7]]) puff(this, c, dx - e * 24 + go, -7 - e * 6, k + e * 5, e, "#f7dfb6", "#c98f62");
    }
    if (falls) ground(this, c, S.r, () => [[4, 0, 0.3], [-61, 0.03, 0.34], [-124, 0.05, 0.42]].forEach(([x, delay, long]) => { const e = (t - 0.12 - delay - long) / 0.4; puff(this, c, x - 26 - e * 10, -5, 7 + e * 5, e, "#f7dfb6", "#c98f62"); puff(this, c, x + 26 + e * 10, -5, 6 + e * 5, e, "#f7dfb6", "#c98f62"); }));
  },
});

/* ===== Bunbuku: a shape-changer that got stuck halfway back from being a kettle =====
   The numbers of a pose mean here: h = middle of the iron belly, torso = its tilt, w, wa = paw and angle of the parasol, o = paw with the fan, fan = its angle,
   head = tilt of the head, lid, spin = height and turn of the lid, heat = glow of the iron 0-1, tail = its rise, sq = squash */
const IRON = { light: "#6a6278", dark: "#3b3449", deep: "#241d31", copper: "#e08a45", copperDim: "#9a4b22", shine: "#ffd09a" };
const FUR = { light: "#c79055", dim: "#87592f", dark: "#3a2527", cream: "#f6e3bb" };
const parasol = (f, c, x, y, a, turn = 0) => f.at(c, x, y, a, () => {
  c.translate(0, 11);
  f.shape(c, [[-2.4, 4], [-2.4, -50], [2.4, -50], [2.4, 4]], "#caa05a", 3.4);
  f.shape(c, [[-46, -36], [-34, -62, 0, -68], [34, -62, 46, -36], [38, -40, 31, -34], [23, -39, 15.5, -33], [8, -38, 0, -32], [-8, -38, -15.5, -33], [-23, -39, -31, -34], [-38, -40, -46, -36]], f.cel(-46, 0, 46, 0, "#8f1d2c", "#dc3b3f", 0.34), 4.2);
  f.flat(c, [[-37, -49], [-24, -58], [-14, -48, 0, -47.6], [14, -48, 24, -58], [37, -49], [22, -39, 0, -39], [-22, -39, -37, -49]], "#fff0d2");
  f.flat(c, [[-37, -49], [-24, -58], [-19, -53, -14, -50], [-18, -44, -20, -41.4], [-30, -44, -37, -49]], "#d3b498");
  for (const k of [-31, -15.5, 0, 15.5, 31]) { const s = k + turn * 5; f.line(c, [[0, -67], [s * 0.72, -58, s, -35]], "#6d1524", 1.7); }
  f.shape(c, [[-4, -66], [-3, -74], [3, -74], [4, -66]], FUR.dark, 3);
});
const sensu = (f, c, x, y, a) => f.at(c, x, y, a, () => {
  const arc = (R, n, d) => Array.from({ length: n + 1 }, (_, i) => { const b = -1.05 + 2.1 * i / n, q = R + (i % 2 ? d : 0); return [Math.sin(b) * q, -Math.cos(b) * q]; });
  f.shape(c, [[0, 7], ...arc(36, 8, -3), [0, 7]], "#fff0d2", 3.6);
  f.flat(c, [[0, 7], ...arc(15, 4, 0)], "#b9803f"); f.flat(c, [...arc(36, 8, -3).slice(0, 4), ...arc(15, 4, 0).slice(0, 2).reverse()], "#dcc3a0");
  oval(f, c, 3, -25, 6.6, 6.6, 0, "#dc3b3f"); for (const p of arc(34, 8, -3).slice(1, 8)) f.line(c, [[p[0] * 0.2, p[1] * 0.2], p], "#a57a4e", 1.4);
});
const lidOf = (f, c) => {
  f.shape(c, [[-5, -10], [-7, -17], [0, -27, 7, -17], [5, -10]], f.cel(-7, 0, 7, 0, IRON.copperDim, IRON.copper, 0.4), 3.6);
  f.shape(c, [[-31, 0], [-29, -13, 0, -14], [29, -13, 31, 0], [0, 8, -31, 0]], f.cel(-31, 0, 31, 0, IRON.copperDim, IRON.copper, 0.34), 4);
  f.line(c, [[-22, -4], [0, 0, 23, -4]], IRON.copperDim, 2); f.line(c, [[6, -10.6], [16, -10, 22, -6.6]], IRON.shine, 2.4);
};
defineFoe({
  id: "bunbuku", level: "n5", temper: "heavy", name: "茶釜", sub: "BUNBUKU · THE DANCING KETTLE", call: "IT", size: 1.04,
  intro: "A monk once put it on the fire, so it ran off and learned to dance on tightropes. It keeps its balance well. It just boils over at careless strokes.",
  colors: { foe: "#d9813b", deep: "#6d3313", glow: "#ffe0b6", slab: "#322b40", under: "#a4521f", name: "#ffe9c9" },
  palette: { robe: "#6a6278", trim: "#e08a45", skin: "#c79055", helm: "#3b3449", crest: "#e08a45", cloth: "#dc3b3f" },
  crest: [
    { fill: "none", stroke: "#140d1c", "stroke-width": "10", d: "M4 30A11 11 0 1 0 4 52 11 11 0 1 0 4 30ZM96 30A11 11 0 1 0 96 52 11 11 0 1 0 96 30Z" },
    { fill: "none", stroke: "#e08a45", "stroke-width": "4.6", d: "M4 30A11 11 0 1 0 4 52 11 11 0 1 0 4 30ZM96 30A11 11 0 1 0 96 52 11 11 0 1 0 96 30Z" },
    { fill: "#6a6278", stroke: "#140d1c", "stroke-width": "3.6", d: "M28 6H72Q104 18 102 54 96 92 50 98 4 92-2 54-4 18 28 6Z" },
    { fill: "#3b3449", d: "M28 7H36Q14 30 20 60 28 86 50 97 4 90 0 54-2 19 28 7Z" },
    { fill: "#9a90aa", d: "M80 16A3 3 0 1 0 80 22 3 3 0 1 0 80 16ZM90 28A3 3 0 1 0 90 34 3 3 0 1 0 90 28ZM20 16A3 3 0 1 0 20 22 3 3 0 1 0 20 16ZM10 28A3 3 0 1 0 10 34 3 3 0 1 0 10 28ZM95 42A3 3 0 1 0 95 48 3 3 0 1 0 95 42Z" },
    { fill: "#e08a45", stroke: "#140d1c", "stroke-width": "3.4", d: "M44-6Q40-22 50-23 60-22 56-6ZM17 9Q18-8 50-9 82-8 83 9 50 19 17 9Z" },
    { fill: "#3a2527", stroke: "#140d1c", "stroke-width": "3", d: "M23 38Q14 18 28 16 40 18 42 30ZM77 38Q86 18 72 16 60 18 58 30Z" },
    { fill: "#c79055", stroke: "#140d1c", "stroke-width": "3.2", d: "M50 25Q74 25 80 46L89 58 79 62 76 72Q64 88 50 89 36 88 24 72L21 62 11 58 20 46Q26 25 50 25Z" },
    { fill: "#f6e3bb", d: "M24 45Q36 28 48 43L50 50 52 43Q64 28 76 45 66 38 54 48L50 60 46 48Q34 38 24 45Z" },
    { fill: "#3a2527", d: "M18 56Q28 40 45 49L46 60Q36 74 22 68ZM82 56Q72 40 55 49L54 60Q64 74 78 68Z" },
    { fill: "#fff6d8", d: "M34 49A7 7 0 1 0 34 63 7 7 0 1 0 34 49ZM66 49A7 7 0 1 0 66 63 7 7 0 1 0 66 49Z" },
    { fill: "#140d1c", d: "M36 52.6A3.6 3.6 0 1 0 36 59.8 3.6 3.6 0 1 0 36 52.6ZM64 52.6A3.6 3.6 0 1 0 64 59.8 3.6 3.6 0 1 0 64 52.6Z" },
    { fill: "#f6e3bb", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 60Q64 60 65 73 62 87 50 87 38 87 35 73 36 60 50 60Z" },
    { fill: "#140d1c", d: "M42 63Q50 58 58 63 56 70 50 71 44 70 42 63Z" },
    { fill: "#7d1020", stroke: "#140d1c", "stroke-width": "2", d: "M40 75Q50 78 60 75 58 84 50 84 42 84 40 75Z" },
  ],
  build: { leg: [19, 19], arm: [24, 24], spine: 40, neck: 0, chains: [], gap: 87, size: 1, hop: 24 },
  poses: {
    idle:   more(pose(-8, -76, 0.02, 0.02, 60, -124, 0.2, 24, -22, -12, 0, -80, -104), { lid: 0, spin: 0, heat: 0.35, tail: 0.5, fan: -0.7, sq: 0 }),
    coil:   more(pose(-24, -66, -0.34, 0.12, 30, -122, -0.1, 2, 0, -42, 0, -92, -76), { lid: 7, spin: 0.1, heat: 1, tail: 0.1, fan: -1.3, sq: 0.09 }),
    dash:   more(pose(2, -92, -1.05, 0.05, -20, -142, -0.75, 60, -84, 26, -34, -62, -118), { lid: 34, spin: -0.3, heat: 1, tail: -0.1, fan: -1.2, sq: -0.05 }),
    strike: more(pose(26, -84, -1.34, 0.16, -14, -140, -0.9, 78, -128, 52, -28, -40, -122), { lid: 64, spin: -0.7, heat: 1, tail: -0.2, fan: -1.1, sq: 0.1 }),
    follow: more(pose(8, -82, -0.85, 0.05, -8, -138, -0.65, 58, -62, 14, -20, -58, -112), { lid: 50, spin: -0.3, heat: 0.8, tail: 0.1, fan: -1, sq: -0.05 }),
    hit:    more(pose(-24, -76, -0.36, -0.3, 14, -132, -0.5, 24, -30, -34, 0, -96, -70), { lid: 22, spin: -0.5, heat: 0.2, tail: 0.9, fan: -1.8, sq: 0 }),
    win:    more(pose(-6, -80, -0.05, -0.12, 54, -122, 0.3, 26, -34, -10, 0, -72, -122), { lid: 3, spin: 0, heat: 0.4, tail: 0.8, fan: -0.4, sq: 0 }),
    fall:   more(pose(-6, -70, -0.4, 0, 20, -110, 0, 30, 0, -22, 0, -80, -90), { lid: 20, spin: 0, heat: 0, tail: 0, fan: -1, sq: 0 }),
  },
  draw(c, S) {
    const falls = this.state === "defeat", t = this.t, r = { ...(falls && t > 0.1 ? this.rig(0.1) : S.r) }, B = S.B, act = this.state === "attack", hurt = this.state === "hit" || falls, win = this.state === "win", idle = !act && !hurt && !win;
    for (const [k, v] of [["lid", 0], ["spin", 0], ["heat", 0.3], ["tail", 0.4], ["fan", -0.7], ["sq", 0]]) r[k] = num(r[k], v);
    if (idle || win) {                                                 // the tightrope: everything leans over the one foot, the arms answer
      const w = win ? wave(this, 5) * 0.12 : wave(this, 1.7) * 0.06 + wave(this, 2.9) * 0.02, up = win ? Math.abs(wave(this, 5)) * 7 : 0;
      r.hx += w * 70; r.hy -= up; r.by -= up; r.torso += w; r.wx += w * 60; r.wy += w * 90 - up; r.wa -= w * 0.8; r.ox += w * 60; r.oy -= w * 110 + up; r.fx += w * 40; r.fy -= w * 40 + up; r.head -= w * 0.6;
    }
    const top = [r.hx + Math.sin(r.torso) * (48 + r.lid), r.hy - Math.cos(r.torso) * (48 + r.lid), r.torso + r.spin], e = falls ? clamp((t - 0.1) / 0.5, 0, 1) : 0, gone = clamp(e * 3.2, 0, 1), off = falls ? this.offset(r) : 0, after = t - 0.6;
    if (falls) {
      r.hx = lerp(r.hx + off, -64, e); r.hy = lerp(r.hy, -46, e * e) - Math.sin(e * Math.PI) * 34 - (after > 0 ? Math.abs(ring(after, 16, 9)) * 9 : 0);
      r.torso = lerp(r.torso, -Math.PI, e) + (after > 0 ? ring(after, 19, 5) * 0.12 : 0); r.heat = 0.2 * (1 - e);
    }
    const cos = Math.cos(r.torso), sin = Math.sin(r.torso), on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y];
    const rattle = calm() || hurt ? 0 : act ? (t < 0.13 ? Math.sin(t * 150) : 0) : win ? wave(this, 34) * 0.5 : this.clock % 2.4 < 0.8 ? wave(this, 38) * Math.sin(this.clock % 2.4 / 0.8 * Math.PI) : 0;
    const paw = (x, y, a, col) => this.at(c, x, y, a, () => { this.ball(c, 0, 0, 8.6, col, 3.8); for (const k of [-3, 1.4]) this.line(c, [[3, k], [7.6, k]], "#8a6a5c", 1.7); });
    const arm = (x, y, goal, col, hold) => {
      const sh = on(x, y), to = between(goal, sh, gone), d = Math.hypot(to[0] - sh[0], to[1] - sh[1]) || 1, h = between(sh, to, Math.min(1, 47 / d)), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], x > 0 ? 1 : -1);
      this.limb(c, sh, el, 9, 8, col); this.limb(c, el, h, 8.4, 7, FUR.dark); if (hold) hold(h); paw(h[0], h[1], Math.atan2(h[1] - el[1], h[0] - el[0]), FUR.dark);
    };
    const leg = (x, fx, fy, col, k) => {
      const hip = on(x, 34), up = clamp(e * 1.6 - 0.5, 0, 1), kick = up * (calm() ? 0 : Math.sin(t * 20 + k * 2) * 5 * Math.exp(-Math.max(0, after) * 5)), to = [lerp(fx + off, r.hx + (k ? -23 : 21) + kick, up), lerp(fy - 8, r.hy - 72 + k * 9, up)], d = Math.hypot(to[0] - hip[0], to[1] - hip[1]) || 1, a = between(hip, to, Math.min(1, 37 / d)), kn = joint(hip[0], hip[1], a[0], a[1], B.leg[0], B.leg[1], -1);
      this.limb(c, hip, kn, 12.5, 10.5, col); this.limb(c, kn, a, 10.5, 8.6, FUR.dark);
      const airy = clamp((-fy - 40) / 40, 0, 1);
      this.at(c, a[0], a[1], falls ? up * (k ? -2.2 : -0.9) : -1.1 * airy - (fy < -12 && !act ? 0.25 : 0), () => {
        this.shape(c, [[-9, -4], [-11, 8], [17, 8], [20, -3, 6, -6], [-2, -9, -9, -4]], FUR.dark, 4); for (const q of [7, 12]) this.line(c, [[q, 7], [q - 1, 2]], "#8a6a5c", 1.7);
      });
    };
    const body = () => {
      // tail
      const fat = [7, 12, 16, 18, 17, 13, 7], wag = wave(this, win ? 7 : 2.3) * 0.12, pts = [on(-44, 22)], limp = [0, 0.3, 1.1, 1.45, 1.4, 0.9, 0.1]; let a = r.tail + (falls ? 0 : wag - r.torso * 0.5);
      for (let i = 1; i < 7; i++) { a += 0.13 + (falls ? 0 : wag * 0.4); const p = pts[i - 1], d = lerp(Math.PI + a, limp[i], e), l = 10.5 + e * 1.5; pts.push([p[0] + Math.cos(d) * l, Math.min(p[1] + Math.sin(d) * l, 1 - fat[i])]); }
      const T = along(pts, fat), back = T.R.slice().reverse(), z = pts[6], y = pts[5], tip = [z[0] + (z[0] - y[0]) * 0.9, z[1] + (z[1] - y[1]) * 0.9];
      this.shape(c, [T.L[0], ...soft(T.L), tip, back[0], ...soft(back)], FUR.light, 4);
      for (const j of [1, 3]) this.flat(c, [T.L[j], T.L[j + 1], [...pts[j + 1], ...T.R[j + 1]], T.R[j], [...pts[j], ...T.L[j]]], FUR.dark);
      this.flat(c, [T.L[5], T.L[6], tip, T.R[6], T.R[5]], FUR.dark);
      if (gone < 1) arm(33, -22, [r.wx + off, r.wy], FUR.dim, (h) => { if (!falls) parasol(this, c, h[0], h[1], r.wa, wave(this, win ? 6 : 1.7)); });
      leg(-18, r.bx, r.by, FUR.dim, 0); leg(18, r.fx, r.fy, FUR.light, 1);
      this.at(c, r.hx, r.hy, r.torso, () => {
        c.scale(1 + r.sq, 1 - r.sq);
        const hang = -r.torso * 0.8, hoop = (x, y) => this.at(c, x, y, falls ? -r.torso : hang, () => { this.ball(c, 0, 0, 5, IRON.dark, 3.4); for (const [col, w] of [[null, 8.6], [IRON.copper, 3.6]]) { if (col && this.mode !== "ink") continue; c.beginPath(); c.arc(0, 9, 10, 0, Math.PI * 2); c.strokeStyle = col || (this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"); c.lineWidth = w; c.stroke(); } });
        // belly below the brim, glowing where the fire was
        this.shape(c, [[-54, 2], [-52, 34, -25, 45], [0, 50, 25, 45], [52, 34, 54, 2]], this.cel(-50, 14, 54, -4, IRON.deep, IRON.dark, 0.34), 5);
        if (this.mode === "ink") {
          const g = clamp(r.heat + (calm() ? 0 : wave(this, 3) * 0.06), 0, 1); c.globalAlpha = this.alpha * g;
          this.flat(c, [[-47, 24], [0, 40, 47, 24], [40, 39, 24, 43.4], [0, 48, -24, 43.4], [-40, 39, -47, 24]], "#c9481c"); this.flat(c, [[-37, 34], [0, 45, 37, 34], [30, 41, 24, 43], [0, 47.6, -24, 43], [-30, 41, -37, 34]], "#ff9a3c");
          c.globalAlpha = this.alpha;
        }
        // open neck, seen only while the lid is up
        this.shape(c, [[-27, -47], [0, -53, 27, -47], [28, -38], [-28, -38]], IRON.dark, 4); oval(this, c, 0, -47, 24, 4, 0, falls && e > 0.4 ? IRON.deep : "#ff9a3c"); if (!falls || e < 0.4) oval(this, c, 0, -46, 21, 2.8, 0, "#fff0c0");
        this.shape(c, [[-28, -43], [0, -38, 28, -43], [57, -34, 58, 4], [0, 16, -58, 4], [-57, -34, -28, -43]], this.cel(-56, 6, 56, -14, IRON.dark, IRON.light, 0.34), 5);
        this.flat(c, [[27, -40], [47, -32, 52, -12], [42, -28, 22, -36]], "#9a90aa");
        if (this.mode === "ink") for (const [row, n, w] of [[-29, 7, 38], [-17, 9, 48], [-5, 9, 53]]) for (let i = 0; i < n; i++) {
          const b = -1.25 + 2.5 * i / (n - 1), x = Math.sin(b) * w, y = row + Math.cos(b) * 8; oval(this, c, x, y + 0.8, 3.5 * Math.cos(b * 0.7), 3.5, 0, IRON.deep); oval(this, c, x + 0.5, y - 0.5, 2.4 * Math.cos(b * 0.7), 2.3, 0, x < -20 ? "#7d748c" : "#b5abc2");
        }
        this.shape(c, [[-63, 1], [0, 15, 63, 1], [66, 5, 62, 9], [0, 24, -62, 9], [-66, 5, -63, 1]], this.cel(-60, 0, 60, 0, IRON.dark, "#7a7189", 0.34), 4);
        this.line(c, [[4, 11.4], [36, 9.6, 58, 4.6]], "#b5abc2", 2);
        hoop(-43, -29); hoop(51, -26);
        oval(this, c, 32, -4, 22, 21, 0, IRON.deep, 3.6); oval(this, c, -27, -6, 12, 12, 0, IRON.deep);
        if (gone === 1) { cross(this, c, 25, -4, 5, "#ffe9b8", 3.6); cross(this, c, 41, -4, 4, "#ffe9b8", 3.4); }
        if (!falls) this.at(c, rattle * 1.2, -48 - r.lid - Math.abs(rattle) * 2.6, r.spin + rattle * 0.06, () => lidOf(this, c));
      });
      // head: badger-dog, the kettle is its hat
      if (gone < 1) { const h = on(37 - gone * 5, -5), k = 1 - gone * 0.5; this.at(c, h[0], h[1], r.torso * (act ? 0.12 : 0.5) + r.head, () => { c.scale(k, k); face(); }); }
      if (gone < 1) arm(-27, -6, [r.ox + off, r.oy], FUR.light, (h) => { if (!falls) sensu(this, c, h[0], h[1], r.fan + wave(this, win ? 10 : 2.6) * 0.16); });
    };
    const face = () => {
      const blink = !calm() && idle && this.clock % 3.1 < 0.13;
      for (const [x, k, col] of [[-13, -4, "#7a5148"], [16, 3, "#c98a78"]]) { this.shape(c, [[x - 8, -14], [x - 13 + k, -31, x + k, -31], [x + 12 + k, -30, x + 8, -13]], FUR.dark, 3.8); this.flat(c, [[x - 3.6, -17], [x - 6 + k, -26, x + k, -26], [x + 6 + k, -25, x + 3.6, -16]], col); }
      this.shape(c, [[-18, -13], [0, -27, 19, -14], [27, -5], [32, 4], [25, 6], [24, 13], [12, 23, 1, 21], [-13, 20, -18, 12], [-28, 12], [-23, 5], [-30, -2]], this.cel(-24, 0, 28, -4, FUR.dim, FUR.light, 0.3), 4);
      this.flat(c, [[-15, -8], [-3, -21, 6, -6], [12, -19, 23, -8], [15, -15, 9.6, -2], [8, 4], [5, -2], [-1, -15, -15, -8]], FUR.cream);
      this.flat(c, [[-20, 0], [-11, -12, 3, -6], [5, 3], [-4, 14, -17, 9]], FUR.dark); this.flat(c, [[27, 0], [20, -11, 11, -6], [9.6, 3], [16, 12, 25, 8]], FUR.dark);
      if (hurt) { this.line(c, [[-11, -5], [-2, 0], [-11, 5]], "#ffe9b8", 3); this.line(c, [[23, -5], [15, 0], [23, 5]], "#ffe9b8", 2.8); }
      else if (win || blink) { this.line(c, [[-11, 2], [-5, -6, 1, 2]], "#ffe9b8", 3); this.line(c, [[14, 2], [18.4, -5, 23, 2]], "#ffe9b8", 2.8); }
      else {
        oval(this, c, -5, -0.4, 6.4, 6.6, 0, "#fff6d8"); oval(this, c, 18, -0.4, 4.8, 5.8, 0, "#fff6d8"); oval(this, c, -2.6, 0, 3.1, 3.4, 0, INK); oval(this, c, 19.4, 0, 2.6, 3.1, 0, INK); oval(this, c, -1.6, -1.4, 1.1, 1.1, 0, "#fff"); oval(this, c, 20.2, -1.4, 1, 1, 0, "#fff");
        if (act) { this.line(c, [[-14, -9], [2, -3]], INK, 4); this.line(c, [[27, -9], [13, -3]], INK, 3.8); }
      }
      this.shape(c, [[-1, 9], [2, 2, 10, 2], [20, 2, 23, 9], [22, 19, 11, 20], [0, 19, -1, 9]], this.cel(-2, 0, 22, 0, "#d3b27e", FUR.cream, 0.28), 2.8);
      this.flat(c, [[6, 4], [12, 0.6, 19, 4], [17, 9.6, 12.4, 9.6], [8, 9.6, 6, 4]], INK); this.line(c, [[10, 4.6], [13, 4]], "#fff", 1.6);
      if (act && t > 0.08 || win) { this.shape(c, [[2, 11], [11, 14, 21, 10.6], [20, 25, 11, 25], [3, 25, 2, 11]], "#7d1020", 2.6); this.flat(c, [[6, 21], [11, 16, 17, 21], [11, 25, 6, 21]], "#ff7f86"); this.flat(c, [[4.4, 12.4], [8.4, 13.4], [6.8, 17]], "#fff6dc"); this.flat(c, [[19, 12], [15.4, 13.2], [17, 16.6]], "#fff6dc"); }
      else if (hurt) this.line(c, [[4, 15], [8, 11, 12, 14.4], [16, 17, 20, 13]], INK, 2.6);
      else { this.line(c, [[2, 12], [7, 17, 12.4, 12.6], [16, 17, 20.6, 11.4]], INK, 2.4); this.flat(c, [[7, 15], [12, 13.4], [17, 14.6], [12, 20, 7, 15]], "#c23a4a"); }
    };
    if (!falls) body();
    else ground(this, c, S.r, () => {
      // everything it held is dropped around it
      const fly = (x0, y0, a0, x1, y1, a1, long, high) => { const k = clamp((t - 0.1) / long, 0, 1); return [lerp(x0 + off, x1, k), lerp(y0, y1, k * k) - Math.sin(k * Math.PI) * high, lerp(a0, a1, k)]; };
      parasol(this, c, ...fly(r.wx, r.wy, r.wa, -120, -11, -0.79, 0.6, 50));
      body();
      sensu(this, c, ...fly(r.ox, r.oy, r.fan, -8, -5, 0.5, 0.54, 40));
      const k = clamp((t - 0.1) / 0.6, 0, 1), drop = clamp((t - 0.1) / 0.3, 0, 1), lie = clamp((t - 0.6) / 0.2, 0, 1);
      this.at(c, lerp(top[0] + off, 58, 1 - (1 - k) * (1 - k)), lerp(top[1], lerp(-30, -5, lie * lie), drop * drop), lerp(lerp(top[2], 7.4, k), Math.PI * 2, lie), () => lidOf(this, c));
    });
    if (this.mode !== "ink" || calm()) return;
    const steam = ["#fffaf0", "#d9b9b0"];
    if (idle || win) for (let i = 0; i < 4; i++) {                     // out from under the lid
      const q = (this.clock * 0.62 + i / 4) % 1, s = i % 2 ? 1 : -1, p = on(s * (30 + q * 16), -50 - q * 34); puff(this, c, p[0], p[1], 3 + q * 5.5, q, ...steam);
    }
    if (act && t < 0.24) for (let i = 0; i < 4; i++) { const q = clamp((t - i * 0.02) / 0.16, 0, 1), s = i % 2 ? 1 : -1, p = on(s * (30 + q * 30), -50 - q * 12 * (i > 1 ? 2 : 0.4)); puff(this, c, p[0], p[1], 6 + q * 7, q, ...steam); }
    if (act && t > 0.13 && t < 0.62) {                                 // the jet that throws it forward
      for (let i = 0; i < 9; i++) { const q = ((t - 0.13) * 5 + i / 9) % 1, fade = clamp((0.62 - t) / 0.2, 0, 1), p = on(Math.sin(i * 2.3) * (6 + q * 20), -58 - q * 92); puff(this, c, p[0], Math.min(p[1], -12), (6 + q * 13) * fade, 0.05 + q * 0.7, ...steam); }
      if (t > 0.21) { const q = (t - 0.21) / 0.41, go = this.offset({ ...r, dash: 1, px: 0 }) - this.offset(r); for (const [x, y, vx, vy, rad, late] of [[70, -116, 18, -62, 16, 0], [84, -92, 34, -46, 10, 0.06], [66, -44, 26, 26, 14, 0.03], [82, -64, 40, 6, 8, 0.1], [54, -132, -14, -48, 10, 0.12]]) { const m = clamp((q - late) / (0.92 - late), 0, 1), g = 1 - (1 - m) * (1 - m); puff(this, c, x + go + vx * g, Math.min(y + vy * g, -9), rad * (0.6 + g * 0.7), m, ...steam); } }
    }
    if (falls && t > 0.6) ground(this, c, S.r, () => { for (let i = 0; i < 4; i++) { const q = clamp((t - 0.6) / 0.5, 0, 1); puff(this, c, -64 + (i - 1.5) * 34 * (1 + q * 0.5), -6, 7 + q * 5, q, "#f7dfb6", "#c98f62"); } });
  },
});
}
