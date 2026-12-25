/* ============================================================
   Kanji Duel — more N5 enemies on the mountain pass: Nurikabe, Tsuchinoko
   ============================================================ */
"use strict";
{
/* poses may carry more numbers than the usual ones; they are blended the same way */
const more = (extra, ...n) => ({ ...pose(...n), ...extra });
const lerp = (a, b, e) => a + (b - a) * e;
const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
/* eyelids: 0 open, 1 shut, once every few seconds */
const blink = (f, every, slow) => { if (calm()) return 0; const t = f.clock % every; return t < slow ? Math.sin(t / slow * Math.PI) : 0; };
/* clouds of dust that melt into one: [x, y, radius]; age 0-1 lets them swell, rise and shrink */
const dust = (f, c, list, age, col, shade) => {
  if (f.mode !== "ink" || calm() || age <= 0 || age >= 1) return;
  const at = list.map(([x, y, q, vx, vy]) => [x + vx * easeOut(age), y + vy * easeOut(age), q * Math.sin(Math.PI * Math.pow(age, 0.45))]).filter((p) => p[2] > 0.8);
  c.globalAlpha = f.alpha * 0.92 * Math.min(1, (1 - age) * 3);
  const lumps = (k, dx, dy, tone) => { c.beginPath(); for (const [x, y, q] of at) for (const [u, v, w] of [[-0.95, 0.3, 0.6], [0, 0, 0.95], [0.95, 0.28, 0.66], [0.3, 0.45, 0.7]]) { const m = q * w * k, X = x + u * q + dx * q, Y = y + v * q + dy * q; c.moveTo(X + m, Y); c.arc(X, Y, m, 0, Math.PI * 2); } c.fillStyle = tone; c.fill(); };
  lumps(1, 0, 0, shade); lumps(0.74, 0.08, -0.16, col); c.globalAlpha = f.alpha;
};
/* crumbs on a short flight: [x, y, vx, vy, size] */
const crumbs = (f, c, list, t, col) => {
  if (f.mode !== "ink" || calm() || t <= 0) return;
  for (const [x, y, vx, vy, s] of list) {
    const px = x + vx * t, py = Math.min(y + vy * t + 520 * t * t, -s * 0.6);
    f.at(c, px, py, vx * t * 0.1, () => f.shape(c, [[-s, -s * 0.5], [s * 0.2, -s], [s, -s * 0.1], [s * 0.5, s * 0.8], [-s * 0.7, s * 0.6]], col, 2.6));
  }
};

/* ===== Nurikabe: a plaster wall that got up and stands in the way ===== */
defineFoe({
  id: "nurikabe", level: "n5", temper: "heavy", name: "塗壁", sub: "NURIKABE · THE WALKING WALL", call: "IT", size: 1,
  intro: "The road ends at a wall, and the wall is asleep. Generations have practised their kanji on it. It only wakes up for the mistakes.",
  colors: { foe: "#8fa3b8", deep: "#33445a", glow: "#e6eef8", slab: "#34465e", under: "#7c9a3c", name: "#f6f1e2" },
  palette: { robe: "#d9d0bc", trim: "#5f7690", skin: "#c9bfab", helm: "#33445a", crest: "#8fa3b8", cloth: "#a99f90" },
  crest: [
    { fill: "#8d8794", stroke: "#140d1c", "stroke-width": "4", d: "M10 6 2 14V56L40 92 50 80Z" },
    { fill: "#d9d0bc", stroke: "#140d1c", "stroke-width": "4", d: "M12 4H94V54L54 95 50 92 44 95 12 62Z" },
    { fill: "#ada294", d: "M14 6H28Q24 40 34 82L14 61Z" },
    { fill: "#5f7690", stroke: "#140d1c", "stroke-width": "4", d: "M0 6 10-12H94L102 6Z" },
    { fill: "#8fa3b8", stroke: "#140d1c", "stroke-width": "3", d: "M12-1A7 7 0 1 0 12 13 7 7 0 1 0 12-1ZM31-1A7 7 0 1 0 31 13 7 7 0 1 0 31-1ZM50-1A7 7 0 1 0 50 13 7 7 0 1 0 50-1ZM69-1A7 7 0 1 0 69 13 7 7 0 1 0 69-1ZM88-1A7 7 0 1 0 88 13 7 7 0 1 0 88-1Z" },
    { fill: "#7c9a3c", stroke: "#140d1c", "stroke-width": "3.6", d: "M2-8Q6-24 22-19 34-29 46-19 60-23 64-10 58 1 49-5 44 9 36-3 26 6 20-4 10 3 2-8Z" },
    { fill: "#fffdf4", stroke: "#140d1c", "stroke-width": "4", d: "M22 34H48Q48 51 35 51 22 51 22 34ZM60 34H86Q86 51 73 51 60 51 60 34Z" },
    { fill: "#140d1c", d: "M35 34H46Q46 45 40.500 45 35 45 35 34ZM62 34H73Q73 45 67.500 45 62 45 62 34ZM18 27 50 28V36L18 36ZM90 27 58 28V36L90 36Z" },
    { fill: "#c1b69f", stroke: "#140d1c", "stroke-width": "3", d: "M50 42H58L61 54H47Z" },
    { fill: "#6d2a2c", stroke: "#140d1c", "stroke-width": "4", d: "M32 61Q54 57 76 61L68 74H42Z" },
    { fill: "#fff6dc", d: "M40 60.500H50V69H41ZM58 60H68L66 68H58Z" },
  ],
  build: { leg: [15, 15], arm: [23, 23], spine: 40, neck: 0, chains: [], gap: 124, size: 1, hop: 34 },
  /* hx, hy: middle of the lower edge · torso: lean · w and o: the two hands, seen from there and turning with the wall · q: squash · jaw: open mouth */
  poses: {
    idle:   more({ q: 0, jaw: 0 }, -8, -25, 0.02, 0, -60, -26, 0, 22, 0, -36, 0, 90, -88, 0),
    coil:   more({ q: 0.05, jaw: 0.2 }, -20, -44, -0.42, 0, -88, -92, 0, 26, -22, -34, 0, 86, -98, 0),
    dash:   more({ q: -0.07, jaw: 0.8 }, -4, -36, 0.16, 0, -92, -98, 0, 26, -12, -26, -4, 92, -98, 0),
    strike: more({ q: 0.02, jaw: 1 }, -4, -50, 0.72, 0, -96, -84, 0, 18, 0, -52, -46, 92, -102, 0),
    follow: more({ q: 0.07, jaw: 0.7 }, 0, -52, 0.84, 0, -98, -70, 0, 20, 0, -50, -56, 98, -88, 0),
    hit:    more({ q: -0.03, jaw: 0.5 }, -18, -38, -0.27, 0, -90, -96, 0, 26, -14, -34, 0, 88, -104, 0),
    win:    more({ q: 0, jaw: 0 }, -6, -26, -0.05, 0, -58, -30, 0, 24, 0, -36, 0, 80, -108, 0),
    fall:   more({ q: 0, jaw: 0.35 }, 6, -47, 0, 0, -68, -28, 0, 18, 0, -18, 0, 138, -78, 0),
  },
  draw(c, S) {
    const { r, P, B } = S, down = fallen(this, r), out = this.state === "defeat", hurt = this.state === "hit" || out, won = this.state === "win", go = this.state === "attack" && this.t < 0.6, now = calm() ? 0 : this.clock, H = 120;
    const wall = P.robe, dim = "#ada294", side = "#857f8e", skin = P.skin, sdim = "#98907f", slate = "#5f7690", line = "#8b8073";
    c.save();
    if (out) { c.rotate(-r.tilt); c.translate(6 * down, -r.lift * down - Math.sin(down * Math.PI) * 8); }
    /* the wall as a leaning board; when beaten it tips over backwards and lies face up. Paths are bent, lines keep their width. */
    const a = r.torso - down * Math.PI / 2, f = lerp(1, 0.5, down), k = -0.32 * down, s = Math.sin(a), o = Math.cos(a), deep = lerp(13, 34, down);
    const m = [(o + k * s) * (1 + r.q), f * s * (1 + r.q), (-s + k * o) * (1 - r.q), f * o * (1 - r.q)];
    const at = (x, y) => [r.hx + m[0] * x + m[2] * y, r.hy + m[1] * x + m[3] * y];
    const on = (draw) => { c.save(); c.transform(m[0], m[1], m[2], m[3], r.hx, r.hy); draw(); c.restore(); };
    const shape = (pts, fill, ink) => { on(() => this.path(c, pts)); this.shape(c, null, fill, ink); };
    const flat = (pts, fill) => { if (this.mode === "ink") { on(() => this.path(c, pts)); this.flat(c, null, fill); } };
    const draw = (pts, col, w) => { if (this.mode === "ink") { on(() => this.path(c, pts, true)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } };
    const oval = (x, y, w, h, fill, ink) => { on(() => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); }); if (ink) this.shape(c, null, fill, ink); else this.flat(c, null, fill); };

    const leg = (x, fx, fy, col, shade) => {
      const hip = at(x, -8), e = [lerp(fx, hip[0] + 34, down), lerp(fy, hip[1] - 6, down)], turn = lerp(fy < -20 ? 0.9 : 0, -1.45, down), an = [e[0] + Math.sin(turn) * 13, e[1] - Math.cos(turn) * 13];
      this.limb(c, hip, an, 14, 12, col, 1.04);
      this.at(c, e[0], e[1], turn, () => {
        this.shape(c, [[-14, -9], [-15, 0], [19, 0], [21, -9, 11, -13], [0, -18, -14, -9]], this.cel(0, -16, 0, 0, col, shade, 0.55));
        for (const q of [7, 13]) this.line(c, [[q, -1], [q - 1, -6]], INK, 2);
      });
    };
    const arm = (sx, sy, to, col, shade, bend, open) => {
      const sh = at(sx, sy), t = at(to[0], to[1]), d = Math.hypot(t[0] - sh[0], t[1] - sh[1]), h = lerp2(sh, t, Math.min(1, 45 / (d || 1))), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend);
      this.limb(c, sh, el, 13, 11.5, col); this.limb(c, el, h, 12, 10, col, 1.15);
      this.at(c, h[0], h[1], Math.atan2(h[1] - el[1], h[0] - el[0]), () => {
        if (open) for (const [y, q] of [[-8, -0.42], [0, 0], [8, 0.42]]) this.at(c, 5, y, q, () => this.limb(c, [0, 0], [13, 0], 5.6, 5, col, 1));
        this.ball(c, 2, 0, 12.5, col);
        this.flat(c, [[-7, 5], [4, 10, 12, 3], [9, 12, 1, 11.6], [-6, 10, -7, 5]], shade);
        if (!open) for (const y of [-5, 0, 5]) this.line(c, [[6, y], [13, y * 0.9]], INK, 2);
      });
    };
    arm(50, -68, [r.ox, r.oy], sdim, tint(sdim, -0.3), won ? -1 : 1, !won);
    leg(-26, r.bx, r.by, sdim, tint(sdim, -0.3)); leg(26, r.fx, r.fy, skin, sdim);

    // the board: side, front, shaded third
    shape([[-54, -H], [-55 - deep, -H + 7], [-60 - deep, -60, -56 - deep, -3], [-55, 2]], side);
    for (const y of [-96, -58, -24]) draw([[-57, y], [-60 - deep * 0.7, y + 2]], tint(side, -0.35), 2);
    shape([[-55, -H], [52, -H], [60, -60, 57, 0], [45, 4], [31, 0], [14, 5], [-6, 1], [-22, 5], [-38, 0], [-55, 3], [-60, -60, -55, -H]], wall, 5);
    flat([[-55, -H], [-24, -H], [-34, -60, -18, 3], [-22, 4.4], [-38, 0], [-55, 2.4], [-59, -60, -55, -H]], dim);
    flat([[-54.6, -12], [-30, -16, -14, -10], [10, -17, 30, -10], [44, -15, 57, -11], [56, -1], [45, 3], [31, -1], [14, 4], [-6, 0], [-22, 4], [-38, -1], [-54.6, 2]], "#93866f");
    flat([[45, -112], [54, -108], [58, -60, 55, -20], [51, -60, 45, -112]], tint(wall, 0.5));
    // straw and bamboo lath where the plaster has come off
    shape([[-46, -98], [-34, -104], [-24, -99], [-12, -101], [-7, -88], [-13, -78], [-9, -70], [-24, -64], [-34, -70], [-46, -66], [-49, -82]], "#4a2f22", 3);
    for (const x of [-39, -28, -17]) draw([[x, -99 + (x === -39 ? 3 : 0)], [x + 1, -70]], "#a8763a", 4.4);
    for (const y of [-92, -82, -73]) draw([[-46, y], [-12, y - 1]], "#dcae5c", 4.4);
    for (const [x, y, u, v] of [[-46, -68, -53, -60], [-34, -69, -36, -58], [-26, -65, -20, -55], [-9, -76, 0, -72], [-9, -90, 1, -93]]) draw([[x, y], [u, v]], "#f0cf7c", 2.6);
    // somebody's homework, and the mark it got
    for (const p of [[[27, -107], [27, -84]], [[15, -96], [15, -83], [39, -83], [39, -96]]]) draw(p, "#3b3142", 4.6);
    draw([[45, -92], [48, -110, 28, -114], [6, -114, 8, -94], [9, -77, 28, -77], [43, -78, 46, -88]], "#d8402f", 2.6);
    // cracks
    draw([[56, -76], [46, -72], [49, -66], [38, -62]], line, 2.4); draw([[-52, -44], [-42, -40], [-44, -32], [-33, -26]], tint(dim, -0.45), 2.4); draw([[-42, -40], [-36, -44]], tint(dim, -0.45), 2);
    if (hurt) for (const p of [[[4, -H + 4], [-4, -98], [6, -86], [-2, -72], [6, -70]], [[57, -40], [46, -34], [48, -24], [36, -16], [38, 0]]]) draw(p, INK, 3.2);
    if (out) shape([[-55, -52], [-38, -58], [-30, -50], [-19, -55], [-29, -44], [-39, -52], [-55, -46]], "#3a2a2c", 2.4);

    // tiles, moss and a sprout
    shape([[-76, -H + 5], [-66, -H - 15], [58, -H - 17], [70, -H + 3]], slate);
    flat([[-74, -H + 3], [-65, -H - 13], [-40, -H - 13], [-46, -H + 3]], hexTint(slate, -0.35)); flat([[-10, -H - 14], [56, -H - 15], [58, -H - 11], [-10, -H - 10]], hexTint(slate, 0.35));
    for (const x of [-55, -33, -11, 11, 33, 52]) draw([[x, -H + 2], [x * 0.93 - 1, -H - 13]], INK, 2);
    [-67, -44, -22, 0, 22, 44].forEach((x, i) => { oval(x, -H + 4, 8, 8, i < 2 ? hexTint(slate, -0.2) : "#8fa3b8", 3.4); oval(x, -H + 4, 3, 3, i < 2 ? hexTint(slate, -0.5) : slate); });
    shape([[57, -H + 6], [70, -H + 3], [64, -H - 8], [56, -H - 4]], "#4a2f22", 3); draw([[59, -H + 1], [73, -H - 6]], "#dcae5c", 3.4);
    const moss = "#7c9a3c", sway = Math.sin(now * 1.9) * 3;
    draw([[20, -H - 16], [20, -H - 26, 24 + sway, -H - 32]], INK, 6); draw([[20, -H - 16], [20, -H - 26, 24 + sway, -H - 32]], "#a9c94e", 2.8);
    shape([[24 + sway, -H - 31], [34 + sway, -H - 45, 45 + sway, -H - 37], [40 + sway, -H - 26, 24 + sway, -H - 31]], "#a9c94e", 3); shape([[24 + sway, -H - 31], [8 + sway, -H - 42, 5 + sway, -H - 31], [11 + sway, -H - 24, 24 + sway, -H - 31]], moss, 3);
    shape([[-70, -H - 8], [-70, -H - 24, -54, -H - 23], [-42, -H - 34, -28, -H - 25], [-14, -H - 32, -4, -H - 22], [8, -H - 26, 16, -H - 19], [30, -H - 23, 34, -H - 13], [30, -H - 6, 22, -H - 9], [18, -H + 2, 10, -H - 6], [4, -H - 11, -4, -H - 7], [-8, -H + 10, -17, -H - 4], [-26, -H - 10, -32, -H - 3], [-38, -H + 14, -47, -H - 2], [-54, -H - 8, -58, -H - 1], [-68, -H + 5, -70, -H - 8]], moss, 3.8);
    flat([[-52, -H - 20], [-42, -H - 30, -30, -H - 22], [-14, -H - 28, -5, -H - 19], [6, -H - 22, 13, -H - 17], [-4, -H - 14, -18, -H - 18], [-36, -H - 14, -52, -H - 20]], "#a9c94e");

    // the face, low and sleepy
    const lid = hurt ? 0 : clamp((go ? 0.05 : won ? 0.5 : 0.46) + blink(this, 3.7, 0.5) * 0.6, 0, 1);
    for (const [x, w, n] of [[-6, 10.5, 1], [32, 9.5, -1]]) {
      const y = -55;
      if (hurt) { draw([[x - 6, y - 6], [x + 6, y + 6]], INK, 4); draw([[x + 6, y - 6], [x - 6, y + 6]], INK, 4); }
      else {
        oval(x, y, w, 9.5, "#fffdf4", 3.6); oval(x + 3, y + 1.6, 4.6, 5, INK); oval(x + 4.8, y - 0.4, 1.5, 1.5, "#fff");
        const l = y - 9.5 + lid * 18.5; shape([[x - w - 1, y - 1], [x - w, y - 11, x, y - 11], [x + w, y - 11, x + w + 1, y - 1], [x + w, l + (go ? -2 : 1)], [x, l + 1.4, x - w, l + 1]], x < 0 ? "#c2b7a5" : skin, 3);
        draw([[x - w + 2, y + 13], [x, y + 16, x + w - 2, y + 13]], line, 2.2);
      }
      const b = go ? 5 : hurt ? -5 : won ? -2 : -1;                      // ledges for brows
      shape([[x - 13, y - 15 - b * n], [x, y - 21, x + 13, y - 15 + b * n], [x + 13, y - 10 + b * n], [x, y - 14, x - 13, y - 10 - b * n]], x < 0 ? "#bcb09c" : "#e8e0cd", 3);
    }
    shape([[10, -50], [8, -38, 13, -36], [21, -34, 24, -40], [22, -46, 19, -51]], "#cfc4af", 3);
    const j = r.jaw * 15;
    if (won) {
      shape([[-12, -29], [14, -21, 42, -31], [40, -11, 16, -10], [-6, -10, -12, -29]], "#6d2a2c", 3.6);
      flat([[-9, -26], [14, -19.4, 39.6, -28], [38.6, -22], [14, -13.6, -6.6, -20]], "#fff6dc"); for (const x of [2, 12, 22, 31]) draw([[x, -23], [x + 0.6, -15]], "#6d2a2c", 2);
    } else if (r.jaw > 0.1) {
      shape([[-4, -26], [14, -31, 34, -27], [40, -20 + j * 0.5, 32, -17 + j], [14, -12 + j, -2, -16 + j], [-10, -20 + j * 0.5, -4, -26]], "#6d2a2c", 3.6);
      flat([[0, -26], [10, -28], [10, -20], [1, -19]], "#fff6dc"); flat([[20, -28], [30, -26.6], [29, -19], [20, -20]], "#fff6dc");
      if (j > 7) flat([[2, -18 + j], [14, -25 + j, 28, -18 + j], [14, -13.6 + j, 2, -18 + j]], "#c8625c");
    } else {
      draw([[-12, -19], [-6, -25, 14, -24], [34, -25, 40, -20]], INK, 4);
      shape([[-1, -24], [8, -24.4], [8, -32], [0, -31]], "#fff6dc", 2.8); shape([[23, -24.4], [32, -24], [31, -31], [23, -32]], "#fff6dc", 2.8);
    }
    arm(-60, -70, [r.wx, r.wy], skin, sdim, down > 0.5 ? -1 : 1, go || this.state === "hit");

    // crumbs and dust
    if (this.state === "idle" && !calm()) { const e = (now * 0.45) % 1; if (e < 0.4) crumbs(this, c, [[at(-44, 0)[0], -40, -6, 0, 3.4]], e * 0.7, wall); }
    if (this.state === "attack") {
      const t = this.t - 0.21; c.translate(0, -r.lift);
      dust(this, c, [[96, -102, 13, 26, -20], [112, -86, 15, 34, 4], [84, -84, 10, -4, -34], [122, -70, 11, 26, 22]], t / 0.3, "#fff8e8", "#cfc3ac");
      dust(this, c, [[46, -7, 11, 30, -4], [30, -9, 13, 12, -10], [-24, -7, 11, -24, -6], [-8, -8, 9, -40, -2]], t / 0.42, "#fff1d6", "#cbb795");
      crumbs(this, c, [[104, -100, 90, -190, 6], [100, -100, -60, -230, 5], [110, -92, 170, -90, 4.4], [98, -96, 20, -260, 4], [112, -80, 120, -20, 5.4]], t < 0.42 ? t : 0, wall);
    } else if (this.state === "hit") crumbs(this, c, [[50, -110, 120, -140, 6.4], [46, -96, 60, -210, 4.6], [54, -84, 170, -60, 5], [40, -120, -20, -190, 4]], this.t < 0.5 ? this.t : 0, wall);
    if (out && down > 0.9) {
      for (const [x, y, q] of [[34, -4, 7], [50, -3, 4.6], [-150, -5, 8], [-166, -3, 5]]) this.shape(c, [[x - q, y + q * 0.5], [x - q * 0.7, y - q * 0.7], [x + q * 0.3, y - q], [x + q, y - q * 0.1], [x + q * 0.8, y + q * 0.5]], x < 0 ? side : wall, 3);
      dust(this, c, [[-140, -8, 14, -30, -8], [-110, -8, 11, -20, -14], [22, -8, 12, 26, -8], [-60, -8, 9, 0, -16]], (this.t - 0.86) / 0.5, "#fff1d6", "#cbb795");
    }
    c.restore();
  },
});

/* ===== Tsuchinoko: a snake the shape of a sake bottle; bites its tail, bowls along and springs open ===== */
/* seven points from the tip of the tail to the head, seen from the middle of the body; roll turns them all */
const snake = (extra, hx, hy, ha, fx, bx, pts) => {
  const o = { ...pose(hx, hy, 0, ha, 0, 0, 0, fx, 0, bx, 0, 0, 0, 0), roll: 0, jaw: 0, fat: 1, air: 0, cup: 0, big: 1, ...extra };
  pts.forEach(([x, y], i) => { o["x" + i] = x - hx; o["y" + i] = y - hy; }); return o;
};
const hoop = (R, hx, hy) => [-342, -302, -246, -186, -126, -68, -24].map((d) => d * Math.PI / 180).map((d) => [hx + Math.cos(d) * R, hy + Math.sin(d) * R]);
defineFoe({
  id: "tsuchinoko", level: "n5", temper: "quick", name: "槌子", sub: "TSUCHINOKO · THE FAT SNAKE", call: "IT", size: 1.08,
  intro: "Whole villages offer a reward for it. It loves sake, tells dreadful lies and swears that it can read every kanji on the bottle.",
  colors: { foe: "#c9a227", deep: "#5c4508", glow: "#fff0b4", slab: "#40410f", under: "#c8352c", name: "#fff2c4" },
  palette: { robe: "#cfa62a", trim: "#f2e2ae", skin: "#cfa62a", helm: "#40280f", crest: "#f2c93e", cloth: "#8c7a1c" },
  crest: [
    { fill: "#c8352c", stroke: "#140d1c", "stroke-width": "3", d: "M24-16H80Q76 4 60 6H44Q28 4 24-16Z" },
    { fill: "#f0b04a", d: "M24-16H80L78-10H26Z" },
    { fill: "#cfa62a", d: "M50 6Q78 6 84 28 104 40 100 60 94 82 50 82 6 82 0 60-4 40 16 28 22 6 50 6Z" },
    { fill: "#8c7a1c", d: "M50 6Q78 6 84 28 104 40 100 60 94 82 50 82Z", opacity: ".55" },
    { fill: "#f2e2ae", d: "M4 60Q50 78 96 60 90 90 50 92 10 90 4 60Z" },
    { fill: "#40280f", d: "M50 8 60 22 50 36 40 22Z" },
    { fill: "#fff6c8", stroke: "#140d1c", "stroke-width": "4", d: "M12 38H42Q40 56 27 56 14 56 12 38ZM88 38H58Q60 56 73 56 86 56 88 38Z" },
    { fill: "#140d1c", d: "M26 38H33V53H26ZM67 38H74V53H67ZM8 32 44 36V42L8 40ZM92 32 56 36V42L92 40Z" },
    { fill: "#f0705a", d: "M2 56Q12 50 20 58 14 68 4 64ZM98 56Q88 50 80 58 86 68 96 64Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "4", d: "M8 58Q20 72 50 72 80 72 92 58" },
    { fill: "#e2344a", stroke: "#140d1c", "stroke-width": "2.4", d: "M46 72H54V86L64 100 50 92 36 100 46 86Z" },
  ],
  build: { leg: [20, 20], arm: [20, 20], spine: 30, neck: 0, chains: [], gap: 142, size: 1, hop: 24, drop: [66, -16, Math.PI] },
  poses: {
    idle:   snake({}, -8, -46, 0, 40, -66, [[-108, -46], [-90, -13], [-60, -34], [-24, -46], [14, -46], [44, -70], [52, -94]]),
    coil:   snake({ roll: -0.9, jaw: 0.3, fat: 0.62, cup: 1, big: 0.84 }, -24, -70, 1.15, 0, -48, hoop(43, -24, -70)),
    dash:   snake({ roll: 4.9, jaw: 0.3, fat: 0.6, cup: 1, big: 0.84 }, 0, -70, 1.15, 26, -26, hoop(43, 0, -70)),
    strike: snake({ roll: Math.PI * 2, jaw: 1, fat: 0.8, air: 12 }, 0, -60, -0.28, 40, -50, [[-98, -18], [-80, -22], [-58, -36], [-20, -52], [22, -68], [56, -88], [78, -98]]),
    follow: snake({ roll: Math.PI * 2, jaw: 0.1, fat: 0.88, air: 0 }, 0, -50, 0.12, 40, -50, [[-100, -48], [-82, -20], [-56, -34], [-18, -46], [24, -54], [58, -76], [80, -88]]),
    hit:    snake({ jaw: 0.6, fat: 1.04 }, -24, -46, -0.5, 24, -84, [[-116, -58], [-102, -26], [-78, -34], [-42, -46], [-6, -48], [8, -80], [4, -104]]),
    win:    snake({ jaw: 0.75, fat: 0.96 }, -10, -60, -0.2, 26, -50, [[-84, -32], [-66, -9], [-34, -36], [-17, -56], [-3, -82], [10, -108], [17, -126]]),
    fall:   snake({ roll: -Math.PI, jaw: 0.35 }, 0, -46, 0.06, 22, -22, [[-92, -40], [-74, -36], [-54, -44], [-18, -46], [20, -46], [52, -46], [74, -53]]),
  },
  draw(c, S) {
    const { r, P } = S, down = fallen(this, r), out = this.state === "defeat", hurt = this.state === "hit" || out, won = this.state === "win", now = calm() ? 0 : this.clock;
    const col = P.robe, dim = "#94791c", back = "#eccb55", belly = P.trim, bdim = "#cdb377", dark = P.helm;
    if (this.state !== "attack" && this.from && this.from.roll > 0.2) this.from.roll = r.roll = 0;      // unwound already
    const roll = this.state === "attack" && this.t > 0.232 ? 0 : calm() ? clamp(r.roll, -Math.PI, 0.2) : r.roll, cs = Math.cos(roll), sn = Math.sin(roll), live = this.state === "idle" || won ? 1 : 0;
    c.save();
    if (out) { c.rotate(-r.tilt); c.translate(-40 * down, -r.lift * down); }
    // points and widths along the body
    const K = [0, 1, 2, 3, 4, 5, 6].map((i) => { let x = r["x" + i], y = r["y" + i]; if (i === 0) { x += Math.sin(now * 2.7) * 4 * live; y += Math.cos(now * 2.7) * 3 * live; } if (i > 4) x += Math.sin(now * 1.6) * 2.4 * live; return [r.hx + x * cs - y * sn, r.hy + x * sn + y * cs]; });
    const W0 = [1, 5.5, 36, 46, 43, 24, 18], pts = [], ws = [], n = 6, puff = r.fat * (1 + Math.sin(now * 2.6) * 0.022 * live);
    for (let i = 0; i < 6; i++) for (let k = 0; k < n + (i === 5 ? 1 : 0); k++) {
      const t = k / n, p = K[Math.max(0, i - 1)], b = K[i], d = K[i + 1], e = K[Math.min(6, i + 2)], u = t * t * (3 - 2 * t);
      pts.push([0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - p[j]) * t + (2 * p[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - p[j] - 3 * d[j] + e[j]) * t * t * t)));
      ws.push(lerp(W0[i], W0[i + 1], u) * (i > 0 && i < 5 ? puff : 1));
    }
    const N = pts.length, dir = pts.map((_, j) => { const p = pts[Math.max(0, j - 1)], b = pts[Math.min(N - 1, j + 1)], d = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1; return [(b[0] - p[0]) / d, (b[1] - p[1]) / d]; });
    const side = (k, i0 = 0, i1 = N) => pts.slice(i0, i1).map((p, j) => { const i = j + i0, w = ws[i] * k; return [p[0] - dir[i][1] * w, p[1] + dir[i][0] * w]; }).map((q, j, l) => { const p = l[j - 1], u = dir[j + i0]; return p && (q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1] < 0 ? (l[j] = p) : q; });      // k: -1 back, 1 belly; no folds in a tight bend
    // it always rests on the ground, however it is turned
    let low = -1e9; for (const p of [...side(1), ...side(-1)]) low = Math.max(low, p[1] + 1); const hc = Math.cos(r.head + roll), hs = Math.sin(r.head + roll); low = Math.max(low, K[6][1] + r.big * (Math.max(hc * 24, -hc * 42) + Math.abs(hs) * 30));
    c.translate(0, -low - r.air - Math.sin(down * Math.PI) * 20);
    const band = (k0, k1, i0, i1) => { const L = side(k0, i0, i1), R = side(k1, i0, i1).reverse(); return [L[0], ...soft(L), R[0], ...soft(R)]; };
    this.shape(c, band(-1, 1), col, 4.4);
    this.flat(c, band(0.16, 0.6, 4), dim);
    this.flat(c, band(0.52, 0.97, 6), belly); this.flat(c, band(0.8, 0.97, 6), bdim);
    this.line(c, (() => { const l = side(0.52, 7); return [l[0], ...soft(l)]; })(), INK, 2);
    const e0 = side(0.54), e1 = side(0.95); for (let i = 9; i < N - 1; i += 2) this.line(c, [e0[i], e1[i]], "#a98f55", 1.9);
    this.flat(c, band(-0.88, -0.72, 13, 25), back);
    // bold diamonds
    const run = [0]; for (let i = 9; i < 33; i++) run.push(run[i - 9] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const all = run[24], fit = clamp(all / 128, 0.7, 1.12);
    for (const [e, z] of [[0.06, 0.6], [0.29, 1], [0.56, 1.08], [0.83, 0.76]]) {
      let n = 1; while (n < 24 && run[n] < all * e) n++;
      const i = n + 8, q = z * fit, w = ws[i], x = pts[i][0] + dir[i][1] * w * 0.3, y = pts[i][1] - dir[i][0] * w * 0.3;
      this.at(c, x, y, Math.atan2(dir[i][1], dir[i][0]), () => { this.flat(c, [[-15 * q, 0], [0, -17 * q], [15 * q, 0], [0, 17 * q]], dark); this.flat(c, [[-7 * q, 0], [0, -8 * q], [7 * q, 0], [0, 8 * q]], "#b0561f"); });
    }
    for (const i of [3, 5]) this.line(c, [side(-0.7)[i], side(0.7)[i]], dark, 3);

    // the head
    const hd = K[6], ha = r.head + roll, jaw = r.jaw * 0.8;
    this.at(c, hd[0], hd[1], ha, () => {
      c.scale(1.12 * r.big, 1.12 * r.big); c.translate(6, -4);
      const lick = live ? Math.max(0, Math.sin(now * 2.2)) * (0.75 + 0.25 * Math.sin(now * 17)) : 0, wag = Math.sin(now * 9) * 2 * live;
      const tongue = (x, y, a, l) => this.at(c, x, y, a, () => this.shape(c, [[-7, 0], [l * 0.3, -6 + wag, l, -2 + wag], [l + 11, -10 + wag], [l + 5, 0 + wag], [l + 11, 9 + wag], [l - 1, 3 + wag], [l * 0.3, 5 + wag, -7, 0]], "#e2344a", 2.8));
      const gape = r.jaw > 0.05;
      if (!gape && lick > 0.1) tongue(34, 9, 0.25, 6 + lick * 13);
      // lower jaw swings open
      this.at(c, -20, 8, jaw, () => {
        this.shape(c, [[-8, -8], [20, -4], [54, -6], [58, 6, 40, 12], [16, 20, -2, 12], [-12, 6, -8, -8]], gape ? "#8a1c2c" : belly, 4);
        this.flat(c, [[-7, 0], [16, 8, 55, 0], [54, 7, 40, 10.4], [16, 18, -1, 10.6], [-7, 6, -7, 0]], belly); this.flat(c, [[-6, 4], [10, 13, 40, 9], [16, 18, -1, 10.6], [-6, 8, -6, 4]], bdim);
        if (gape) this.line(c, [[-7, 0], [16, 8, 55, 0]], INK, 2.4);
      });
      if (gape) {
        this.flat(c, [[-20, 2], [30, 6], [20, 12 + r.jaw * 14], [-12, 12 + r.jaw * 6]], "#8a1c2c");
        tongue(-2, 12 + r.jaw * 5, out ? 0.15 : 0.12 + jaw * 0.55, out ? 38 : 26 + r.jaw * 14);
        for (const [x, l] of [[8, 13], [29, 12]]) this.shape(c, [[x - 3.4, 5], [x + 4, 5], [x + 1, 6 + l * clamp(r.jaw * 1.6, 0.4, 1)]], "#fffdf4", 2.4);
      }
      // broad flat skull with puffed cheeks
      this.shape(c, [[-34, 0], [-36, -18, -20, -26], [-4, -36, 16, -31], [32, -28, 37, -15], [43, -8, 41, 3], [36, 9, 22, 8], [4, 12, -14, 13], [-32, 14, -34, 0]], this.cel(-6, -30, 0, 12, col, dim, 0.72), 4.4);
      this.flat(c, [[-14, -28], [0, -33, 14, -29], [2, -28, -12, -23]], back);
      this.flat(c, [[-32, -8], [-26, -16], [-17, -9], [-23, 0]], dark); this.flat(c, [[7, -29.4], [15, -29], [19, -22], [12, -17], [5, -23]], dark);
      // sake blush
      this.flat(c, [[-20, 2], [-18, -5, -9, -4], [0, -3, 0, 3], [-3, 9, -11, 8], [-20, 8, -20, 2]], "#ee6f52"); this.flat(c, [[33, -4], [38, -5, 40, 0], [39, 4, 34, 3], [31, 0, 33, -4]], "#ee6f52");
      for (const x of [-15, -10, -5]) this.line(c, [[x, 4], [x + 3, -1]], "#ffc09a", 1.8);
      // the smirk
      if (!gape) this.line(c, [[-20, 1], [-19, 9, -8, 11], [16, 13, 34, 7], [39, 5, 40, 0]], INK, 3.4); else this.line(c, [[-20, 3], [-17, 10, -8, 12]], INK, 3);
      dot(this, c, 31, -5, 1.6, INK); dot(this, c, 37, -5, 1.4, INK);
      const lid = clamp((this.state === "attack" ? 0.2 : 0.42) + blink(this, 2.9, 0.22), 0, 1);
      for (const [x, y, q] of [[-2, -14, 9.4], [24, -15, 7.8]]) {
        if (hurt) { cross(this, c, x, y, 5, INK, 3.6); continue; }
        if (won) { this.line(c, [[x - q * 0.8, y + 2], [x, y - 9, x + q * 0.8, y + 2]], INK, 3.8); continue; }
        this.ball(c, x, y, q, "#fff3a6", 3.2);
        this.flat(c, [[x + 2, y - q * 0.8], [x + 6, y, x + 2, y + q * 0.8], [x - 1.4, y, x + 2, y - q * 0.8]], INK); dot(this, c, x + 5, y + 1, 1.3, "#fff");
        const l = y - q + lid * q * 2; this.shape(c, [[x - q - 1.4, y - 1], [x - q, y - q - 2, x, y - q - 1.4], [x + q, y - q - 2, x + q + 1.4, y - 1], [x + q, l + 0.6], [x - q, l + (x < 9 ? -1.4 : 2.6)]], "#dcb53a", 2.8);
      }
      if (!won) { this.line(c, [[-13, -24], [-3, -30, 8, -23]], INK, 3.6); this.line(c, [[17, -25], [25, -29, 32, -22]], INK, 3.2); }
    });
    if (!hurt) {                       // the cup rides on its head; while it rolls, the cup simply waits above
      const u = 4, v = -41, p = [hd[0] + Math.cos(ha) * u - Math.sin(ha) * v, hd[1] + Math.sin(ha) * u + Math.cos(ha) * v], q = lerp2(p, [r.hx + 4, r.hy - 88], r.cup);
      this.weapon(c, q[0], q[1], (Math.sin(ha) * 0.8 - 0.14) * (1 - r.cup) + 0.25 * r.cup + Math.sin(now * 1.6) * 0.05 * live);
    }
    if (this.state === "hit") this.weapon(c, hd[0] + 10 + this.t * 60, hd[1] - 46 - Math.sin(clamp(this.t / 0.5, 0, 1) * Math.PI) * 26, 0.4 + this.t * 5);

    if (this.state === "attack") {
      c.translate(0, low + r.air - r.lift);
      dust(this, c, [[-20, -8, 11, -40, -8], [-38, -7, 9, -46, -14], [-6, -7, 8, -22, -4], [-54, -6, 7, -40, -4]], (this.t - 0.09) / 0.34, "#fff1d6", "#cbb795");
      const t = (this.t - 0.21) / 0.16;
      if (t > 0 && t < 1 && this.mode === "ink" && !calm()) this.at(c, 134, -78, 0, () => {          // the snap
        c.globalAlpha = this.alpha * (1 - t * t);
        for (let i = 0; i < 7; i++) this.at(c, 0, 0, i * 0.9 - 0.4, () => this.flat(c, [[18 + t * 16, -3.4], [34 + t * 26, 0], [18 + t * 16, 3.4]], i % 2 ? "#ffffff" : "#ffd95a"));
        c.globalAlpha = this.alpha;
      });
    }
    c.restore();
  },
  /* its red sake cup */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-6, -3], [6, -3], [7.4, 3], [-7.4, 3]], "#8c1f20", 3);
      this.shape(c, [[-19, -13], [19, -13], [15, -2, 5, -1.6], [-5, -1.6], [-15, -2, -19, -13]], "#d23a2e", 3.4);
      this.flat(c, [[-16.6, -10], [-13, -3, -5, -2.6], [2, -2.6], [-8, -5, -10, -11]], "#8c1f20");
      this.shape(c, [[-19, -13], [0, -18, 19, -13], [0, -8.6, -19, -13]], "#f6d98a", 2.6);
    });
  },
});
}
