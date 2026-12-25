/* ============================================================
   Kanji Duel — more N5 enemies on the mountain pass: Katatsumuri (the snail inn), Suzume (the sparrow hostess)
   ============================================================ */
"use strict";
{
/* poses may carry more numbers than the usual ones; they are blended the same way */
const more = (extra, ...n) => ({ ...pose(...n), ...extra });
const lerp = (a, b, e) => a + (b - a) * e;
const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
const turn = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const bez = (a, b, d, t) => [0, 1].map((k) => (1 - t) * (1 - t) * a[k] + 2 * (1 - t) * t * b[k] + t * t * d[k]);
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
/* eyelids: 0 open, 1 shut, once every few seconds */
const blink = (f, every, slow, shift = 0) => { if (calm()) return 0; const t = (f.clock + shift) % every; return t < slow ? Math.sin(t / slow * Math.PI) : 0; };
/* 1 while it stands about, fading as something happens */
const idling = (f) => (f.state === "idle" ? clamp(f.t / 0.25, 0, 1) : clamp(1 - f.t / 0.06, 0, 1));
/* back from the falling body to the ground's own frame */
const world = (f, c, r, draw) => { c.save(); c.rotate(-r.tilt); c.translate(-f.offset(r), -r.lift); draw(); c.restore(); };
/* the two sides of a tube along points, w = half width at each; `tube` closes them to one outline */
const sides = (pts, ws) => {
  const A = [], B = [], n = pts.length;
  for (let j = 0; j < n; j++) {
    const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * ws[j], y = (b[0] - a[0]) / d * ws[j];
    A.push([pts[j][0] - x, pts[j][1] - y]); B.push([pts[j][0] + x, pts[j][1] + y]);
  }
  return { A, B };
};
const tube = (P, Q) => { const q = Q.slice().reverse(); return [P[0], ...soft(P), q[0], ...soft(q)]; };
/* clouds of dust that melt into one: [x, y, radius, drift x, drift y]; age 0-1 */
const dust = (f, c, list, age, col, shade) => {
  if (f.mode !== "ink" || calm() || age <= 0 || age >= 1) return;
  const at = list.map(([x, y, q, vx, vy]) => [x + vx * easeOut(age), y + vy * easeOut(age), q * Math.sin(Math.PI * Math.pow(age, 0.45))]).filter((p) => p[2] > 0.8);
  c.globalAlpha = f.alpha * 0.92 * Math.min(1, (1 - age) * 3);
  const lumps = (k, dx, dy, tone) => { c.beginPath(); for (const [x, y, q] of at) for (const [u, v, w] of [[-0.95, 0.3, 0.6], [0, 0, 0.95], [0.95, 0.28, 0.66], [0.3, 0.45, 0.7]]) { const m = q * w * k, X = x + u * q + dx * q, Y = y + v * q + dy * q; c.moveTo(X + m, Y); c.arc(X, Y, m, 0, Math.PI * 2); } c.fillStyle = tone; c.fill(); };
  lumps(1, 0, 0, shade); lumps(0.74, 0.08, -0.16, col); c.globalAlpha = f.alpha;
};
/* the star where a blow lands; t 0-1 */
const smack = (f, c, x, y, t, a, b) => {
  if (f.mode !== "ink" || calm() || t <= 0 || t >= 1) return;
  c.globalAlpha = f.alpha * (1 - t * t);
  for (let i = 0; i < 8; i++) f.at(c, x, y, i * 0.785 + 0.3, () => f.flat(c, [[14 + t * 16, -3.8], [(i % 2 ? 40 : 30) + t * 26, 0], [14 + t * 16, 3.8]], i % 2 ? a : b));
  c.globalAlpha = f.alpha;
};

/* ===== Katatsumuri: an unhurried snail and the inn on its back ===== */
const R0 = 76, WIND = 0.0867, MOUTH = 0.75;                       // the shell winds in from its mouth: under, back, over the top, front
const coilAt = (p, k = 1) => { const l = R0 * Math.exp(-WIND * p) * k; return [Math.cos(MOUTH + p) * l, Math.sin(MOUTH + p) * l]; };
const wind = (from, to, n, k) => Array.from({ length: n + 1 }, (_, i) => coilAt(from + (to - from) * i / n, k));
const SHELL = wind(0, Math.PI * 2, 30), GROOVE = wind(Math.PI * 2, 18.4, 44), STRIPE = wind(0.1, 11.4, 44, 0.8), SHADE = wind(Math.PI * 2, 18, 44, 1.08);
const EAVES = [[-59, -52], [59, -52], [0, -84]];
defineFoe({
  id: "katatsumuri", level: "n5", temper: "heavy", name: "蝸牛", sub: "KATATSUMURI · THE SNAIL INN", call: "IT", size: 1.06,
  intro: "The slowest inn in the country. A room costs one kanji, read aloud, and guests who misread it are shown out by the whole building.",
  colors: { foe: "#9bbf3b", deep: "#44571a", glow: "#f0ffc0", slab: "#5a2a3c", under: "#e0a040", name: "#f6ffd8" },
  palette: { robe: "#9bbf3b", trim: "#ffd873", skin: "#9bbf3b", helm: "#8f4b52", crest: "#ffcf5a", cloth: "#d8432f" },
  crest: [
    { fill: "#8f4b52", stroke: "#140d1c", "stroke-width": "3", d: "M50-6Q100-4 104 46 100 92 50 94 0 92-4 46 0-4 50-6Z" },
    { fill: "#5b2a3f", d: "M50-4Q98-2 102 46 98 90 50 92Z", opacity: ".7" },
    { fill: "none", stroke: "#d99a84", "stroke-width": "4", "stroke-linecap": "round", d: "M8 30Q2 60 20 78M92 30Q98 60 80 78M50 24V38" },
    { fill: "#46627e", stroke: "#140d1c", "stroke-width": "3", d: "M34-22H66Q80-8 112-10 106 6 92 8 50-2 8 8-6 6-12-10 20-8 34-22Z" },
    { fill: "none", stroke: "#a9c8dc", "stroke-width": "3.4", "stroke-linecap": "round", d: "M42-15 38-5M58-15 62-5M27-10 16-1M73-10 84-1" },
    { fill: "#9bbf3b", stroke: "#140d1c", "stroke-width": "3.4", d: "M31 46 26 24H38L43 42H57L62 24H74L69 46Q88 50 86 64 78 92 50 94 22 92 14 64 12 50 31 46Z" },
    { fill: "#64802a", d: "M70 48Q86 52 84 64 76 90 50 92 70 84 74 66 76 56 70 48Z" },
    { fill: "#fffdf0", stroke: "#140d1c", "stroke-width": "3.6", d: "M27-1A16 16 0 1 0 27 31 16 16 0 1 0 27-1ZM73-1A16 16 0 1 0 73 31 16 16 0 1 0 73-1Z" },
    { fill: "#140d1c", d: "M31 13A7 7 0 1 0 31 27 7 7 0 1 0 31 13ZM69 13A7 7 0 1 0 69 27 7 7 0 1 0 69 13Z" },
    { fill: "#c4e25e", stroke: "#140d1c", "stroke-width": "3", d: "M11 14Q11-2 27-2 43-2 43 14ZM57 14Q57-2 73-2 89-2 89 14Z" },
    { fill: "#f08a6a", d: "M18 58Q25 51 32 58 25 65 18 58ZM82 58Q75 51 68 58 75 65 82 58Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "4.6", "stroke-linecap": "round", d: "M31 62Q50 80 69 62" },
  ],
  // hx, hy: middle of the shell, torso: its tilt, roll: turns on top of that · w: the head, head: its tilt · b: tail, f: where the neck begins, k: how the neck bends
  // e, d: near and far eye seen from the head · foot: 1 = belly on the ground · coil: how much the neck is a spring
  build: { leg: [20, 20], arm: [20, 20], spine: 30, neck: 0, chains: [], gap: 158, size: 1.02, hop: 26 },
  poses: {
    idle:   more({ roll: 0, kx: 68, ky: -10, ex: -12, ey: -50, dx: 21, dy: -45, foot: 1, coil: 0, big: 1 }, -26, -80, 0, 0, 80, -66, 0, 30, 0, -112, 0, 0, 0),
    coil:   more({ roll: -0.5, kx: 0, ky: -56, ex: 32, ey: -36, dx: 46, dy: -16, foot: 0.4, coil: 0, big: 0.8 }, -34, -66, 0, 0, -6, -62, 0, 6, -48, -48, -40, 0, 0),
    dash:   more({ roll: 5.2, kx: 0, ky: -60, ex: 4, ey: -8, dx: 8, dy: -4, foot: 0, coil: 0, big: 0.7 }, 0, -68, 0, 0, 2, -64, 0, 6, -62, -18, -62, 0, 0),
    strike: more({ roll: Math.PI * 2, kx: 60, ky: -40, ex: -34, ey: -31, dx: -14, dy: -44, foot: 0.7, coil: 1, big: 1.08 }, -24, -78, 0.12, 0, 116, -84, -0.06, 12, -22, -66, -4, 0, 0),
    follow: more({ roll: Math.PI * 2, kx: 62, ky: -34, ex: -4, ey: -48, dx: 26, dy: -40, foot: 0.8, coil: 0.7, big: 1.04 }, -26, -79, 0.05, 0, 112, -72, 0.1, 16, -14, -78, -2, 0, 0),
    hit:    more({ roll: 0, kx: 44, ky: -8, ex: -36, ey: -34, dx: -10, dy: -50, foot: 1, coil: 0.3, big: 1 }, -36, -83, -0.22, 0, 40, -84, -0.55, 20, 0, -108, 0, 0, 0),
    win:    more({ roll: 0, kx: 70, ky: -6, ex: -17, ey: -47, dx: 18, dy: -47, foot: 1, coil: 0, big: 1.04 }, -28, -81, -0.06, 0, 76, -90, -0.16, 32, 0, -110, 0, 0, 0),
    fall:   more({ roll: 0, kx: 60, ky: -80, ex: 0, ey: 0, dx: 0, dy: 0, foot: 0, coil: 0, big: 1 }, -40, -60, 0, 0, 40, -20, 0, 34, -4, -2, 0, 0, 0),
  },
  draw(c, S) {
    const { P } = S, out = this.state === "defeat", q = out ? clamp((this.t - 0.1) / (this.dur - 0.16), 0, 1) : 0, e = q * q * (3 - 2 * q), hurt = this.state === "hit" || out, won = this.state === "win";
    if (this.state !== "attack" && this.from && this.from.roll) this.from.roll = S.r.roll = 0;      // unwound already
    // it topples backwards on its roof, and the neck slides out after
    const LIE = { ...POSES.katatsumuri.fall, hx: -86, hy: -56, torso: -1.42, wx: 0, wy: -26, head: 0.14, fx: -56, fy: -84, bx: -90, by: -60, kx: 0, ky: -122, ex: 36, ey: 5, dx: 50, dy: 1 };
    const r = out && this.t >= 0.1 ? { ...mix(POSES.katatsumuri.hit, LIE, e), px: 0, lift: 0, tilt: 0 } : S.r;
    const live = idling(this), alive = out ? 0 : 1, now = calm() ? 0 : this.clock;
    const col = P.robe, dim = "#66832a", pale = "#cfe56e", sole = "#e6dd97", wet = "#f3ffd0";
    const paint = () => {
      const roll = calm() || (this.state === "attack" && this.t > 0.232) ? 0 : r.roll, a = r.torso + roll + wave(this, 1.3) * 0.012 * live, hx = r.hx;
      let low = -1e9; for (const p of SHELL) low = Math.max(low, turn(p, a)[1]); for (const p of EAVES) low = Math.max(low, turn(p, a)[1]);
      const hy = Math.min(r.hy, -low - 1) - Math.sin(e * Math.PI) * 10, onShell = (x, y) => { const p = turn([x, y], a); return [hx + p[0], hy + p[1]]; };
      // the wet track it leaves
      if (r.foot > 0.95 && alive && this.mode === "ink") {
        c.globalAlpha = this.alpha * 0.55; this.flat(c, [[r.bx - 34, 2], [r.bx - 10, -2.6, r.bx + 16, -1], [r.fx + 30, 1], [r.fx + 10, 5, r.bx, 5], [r.bx - 22, 6, r.bx - 34, 2]], "#d8f0a8"); c.globalAlpha = this.alpha;
        this.line(c, [[r.bx - 24, 2], [r.bx + 4, 1]], "#ffffff", 1.8); this.line(c, [[r.bx + 14, 3.2], [r.bx + 34, 3.2]], "#ffffff", 1.6);
      }
      const nod = Math.sin(now * 1.3) * 1.6 * live, H = [r.wx + nod, r.wy + Math.sin(now * 2.6) * 1.2 * live], ha = r.head + Math.sin(now * 0.9) * 0.05 * live;
      // tail, belly and neck in one piece
      const pts = [], ws = [], N0 = 6, N1 = 10, base = [r.fx, r.fy - 15 * r.foot];
      for (let i = 0; i < N0; i++) { const u = i / N0, w = lerp(1.5, 15, Math.pow(u, 0.75)); pts.push([lerp(r.bx, r.fx, u), lerp(r.by, r.fy, u) - w * r.foot]); ws.push(w); }
      const end = [H[0] - 4, H[1] + 6];
      for (let i = 0; i <= N1; i++) { const u = i / N1; pts.push(bez(base, [r.kx, r.ky], end, u)); ws.push(lerp(16, 13, u) * (1 + 0.2 * r.coil * Math.cos(i * Math.PI)) * (1 - r.coil * 0.12)); }
      const { A, B } = sides(pts, ws); for (const p of [...A, ...B]) p[1] = Math.min(p[1], -0.5);
      this.shape(c, tube(A, B), col, 4.4);
      const M = pts.map((p, i) => lerp2(p, B[i], 0.25)), T = pts.map((p, i) => lerp2(p, A[i], 0.62));
      this.flat(c, tube(M.slice(1), B.slice(1).map((p, i) => lerp2(p, pts[i + 1], 0.06))), dim);
      for (let i = N0 + 1; i < N0 + N1; i += 1) if (r.coil > 0.2 && i % 2) this.line(c, [lerp2(A[i], pts[i], 0.15), [pts[i][0] + 4, pts[i][1], ...lerp2(B[i], pts[i], 0.15)]], "#3f5418", 2.4);
      if (r.coil < 0.5) for (const [i, k, s] of [[8, 0.2, 3.4], [10, -0.25, 2.8], [12, 0.25, 3.2], [2, 0, 2.6]]) { const p = lerp2(pts[i], k > 0 ? A[i] : B[i], Math.abs(k)); dot(this, c, p[0], p[1], s, dim); }
      this.line(c, [T[9], ...soft(T.slice(9, 15))], wet, 3); this.line(c, [T[2], T[4]], wet, 2.6);
      if (r.foot > 0.95) {               // the frill of the foot
        const x0 = r.bx + 4, x1 = r.fx + 33, hem = [[x0, -0.5]], n = 9; for (let i = 0; i < n; i++) { const u = lerp(x0, x1, (i + 0.5) / n), v = lerp(x0, x1, (i + 1) / n), z = lerp(3, 9, Math.min(1, (i + 1) / 4)) + Math.sin(now * 2 - i * 1.1) * 1.1 * live; hem.push([u, -z - 3, v, i === n - 1 ? -0.5 : -z + 1]); }
        this.shape(c, hem, sole, 3.2);
      }
      // smoke from the kitchen
      if (Math.abs(roll) < 0.1 && this.mode === "ink") {
        const s = onShell(-25, -93), pf = []; for (let i = 0; i <= 7; i++) pf.push([s[0] - i * i * 0.5 - Math.sin(now * 1.7 - i * 0.8) * i * 1.2, s[1] - i * (out ? 3.4 : 5.2)]);
        const K = sides(pf, [2, 2.6, 3, 3.4, 3.2, 2.8, 2, 0.6]); c.globalAlpha = this.alpha * (out ? 0.5 : 0.78); this.flat(c, tube(K.A, K.B), out ? "#8d7f92" : "#fff2e0"); c.globalAlpha = this.alpha;
      }
      // head: stalks first, then the face, then the eyes on top
      const head = () => this.at(c, H[0], H[1], ha, () => {
        c.scale(1.14 * r.big, 1.14 * r.big);
        const eye = (near) => {
          const s = near ? 1 : 2.4, root = near ? [-5, -11] : [11, -12], limp = out ? e : 0;
          const p = [(near ? r.ex : r.dx) + wave(this, near ? 0.9 : 1.37, s) * 4.5 * Math.max(live, won ? 0.6 : 0), (near ? r.ey : r.dy) + wave(this, near ? 1.23 : 0.8, s * 2) * 3.4 * Math.max(live, won ? 0.6 : 0)];
          const m = [root[0] + (p[0] - root[0]) * (0.25 + limp * 0.3) , root[1] + (p[1] - root[1]) * 0.65 - limp * (near ? 26 : 16)], tb = [0, 0.25, 0.5, 0.75, 1].map((t) => bez(root, m, p, t)), k = near ? 1 : 0.84;
          const G = sides(tb, [6.4, 5.2, 4.4, 4, 4.6].map((v) => v * k)); this.shape(c, tube(G.A, G.B), near ? col : "#88a834", 3.8);
          if (near) this.line(c, [lerp2(G.A[1], tb[1], 0.5), lerp2(G.A[3], tb[3], 0.5)], wet, 2);
          return () => {
            const x = p[0], y = p[1], b = near ? 12 : 9.8;
            if (hurt) { this.ball(c, x, y, b, "#fffdf0", 3.6); cross(this, c, x, y, b * 0.48, INK, 3.4); return; }
            this.ball(c, x, y, b, "#fffdf0", 3.6);
            const wide = this.state === "attack" && r.coil < 0.4, gz = near ? 0.35 + wave(this, 0.62) * 0.9 * live : 2.2 + wave(this, 0.83, 1.4) * 1.1 * live, gr = b * 0.36, gx = this.state === "attack" ? gr : won ? gr * 0.8 : Math.cos(gz) * gr, gy = this.state === "attack" ? 0 : won ? gr * 0.9 : Math.sin(gz) * gr * 0.7 + 1;
            dot(this, c, x + gx, y + gy, b * 0.46, INK); dot(this, c, x + gx + 1.6, y + gy - 1.8, b * 0.15, "#fff");
            // the lid of someone who has never had to hurry
            const lid = clamp((this.state === "attack" ? (wide ? 0.1 : 0.34) : won ? 0.46 : near ? 0.42 : 0.34) + blink(this, near ? 3.7 : 4.9, 0.28, s), 0.05, 1), th = Math.asin(clamp(lid * 2 - 1, -0.96, 0.96)), tl = (this.state === "attack" ? 2.4 : 0) * (near ? 1 : -1);
            const rim = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const v = -Math.PI - th + (Math.PI + 2 * th) * i / 8; return [x + Math.cos(v) * (b + 0.6), y + Math.sin(v) * (b + 0.6)]; }); rim[0][1] -= tl; rim[8][1] += tl;
            this.shape(c, [rim[0], ...soft(rim)], near ? "#b4d450" : "#a3c444", 3); if (lid > 0.8) this.line(c, [[x - b * 0.75, y + b * 0.25], [x, y + b * 0.8, x + b * 0.75, y + b * 0.25]], INK, 2.6);
          };
        };
        const far = eye(false), near = eye(true);
        this.shape(c, [[-18, 9], [-22, -9, -11, -16], [-1, -22, 13, -18], [28, -15, 31, -1], [32, 13, 18, 18], [0, 23, -18, 9]], this.cel(0, -20, 5, 18, col, dim, 0.76), 4.2);
        // no seam towards the neck
        if (this.mode === "ink" && r.coil < 0.5 && !out) this.flat(c, [[-17, -4], [-6, -8], [2, 13], [-8, 13.6], [-16, 8]], col);
        this.flat(c, [[-6, -14], [4, -18.4, 13, -15.4], [4, -14.6, -4, -10.8]], wet); dot(this, c, 19, -12, 1.8, wet);
        this.flat(c, [[-9, 4], [-7, -2, 0, -1], [6, 1, 3, 6], [-4, 9, -9, 4]], "#f08a6a"); this.flat(c, [[25, -3], [29, -4, 29.4, 0], [28, 4, 25, 2]], "#f08a6a");
        far(); near();
        // two short feelers
        if (e < 0.5) for (const [x, y, k] of [[27, 11, 0], [15, 17, 1.7]]) this.at(c, x, y, wave(this, 2.3, k) * 0.2 - 0.3, () => this.shape(c, [[-3, -1], [-3.4, 8, 0, 9], [4, 8, 3.4, -1]], "#b4d450", 2.8));
        if (hurt) { this.shape(c, [[9, 8], [16, 2, 24, 6], [24, 14, 16, 14.4], [9, 14, 9, 8]], "#5c2030", 2.8); if (out) this.shape(c, [[18, 10], [26, 9, 31, 14], [31, 20, 25, 18], [20, 16, 18, 10]], "#e88a90", 2.4); }
        else if (won || (this.state === "attack" && r.coil > 0.4)) { this.shape(c, [[3, 4], [16, 10, 28, 1], [28, 14, 16, 15.4], [6, 15, 3, 4]], "#5c2030", 3); this.flat(c, [[10, 13.4], [17, 8.6, 24, 11.4], [21, 14.4, 16, 14.2], [12, 14.4, 10, 13.4]], "#e88a90"); }
        else { this.line(c, [[4, 4], [8, 12, 17, 11.6], [25, 10.6, 28.6, 3]], INK, 3.2); this.line(c, [[1.6, 5.4], [3.6, 2.4, 7, 2.6]], INK, 2.6); }
      });
      const inside = this.state === "attack" && this.t < 0.2; if (inside) head();
      // the inn
      this.at(c, hx, hy, a, () => {
        const lit = !out || (this.t < 0.6 && Math.floor(this.t * 16) % 2 === 0), glow = lit ? (Math.sin(now * 7) + Math.sin(now * 4.3) > 1.75 ? "#ffc64f" : "#ffe08a") : "#5c4a58", plum = P.helm, dark = "#5b2a3f", wood = "#5a3524";
        this.shape(c, [[-31, -89], [-19, -89], [-19, -66], [-31, -66]], "#8b7a78", 3.4); this.shape(c, [[-33, -93], [-17, -93], [-17, -88], [-33, -88]], "#5d5160", 3);
        this.shape(c, [SHELL[0], ...soft(SHELL)], this.cel(-52, 26, 50, -26, dark, plum, 0.34), 4.6);
        this.line(c, [STRIPE[0], ...soft(STRIPE)], "#b9706a", 6);
        this.line(c, [SHADE[0], ...soft(SHADE)], "#4a2036", 5.4);
        this.line(c, [GROOVE[0], ...soft(GROOVE)], INK, 3.4);
        for (const p of [1.55, 1.95, 2.35, 2.75]) this.line(c, [coilAt(p, 0.955), [...coilAt(p + 0.1, 0.8), ...coilAt(p + 0.02, 0.66)]], "#5b2a3f", 2);
        // lip of the shell
        const l0 = coilAt(0.04, 1.03), l1 = coilAt(Math.PI * 2 - 0.12, 1); this.shape(c, [[l1[0] - 3, l1[1] - 4], [l1[0] + 6, l1[1] - 6, l1[0] + 7, l1[1] + 4], [l0[0] + 9, l0[1] - 12, l0[0] + 1, l0[1] + 3], [l0[0] - 6, l0[1] + 4, l0[0] - 5, l0[1] - 5], [l0[0] + 1, l0[1] - 16, l1[0] - 3, l1[1] + 5]], "#e9c9a0", 3.2);
        // round paper window in the middle of the spiral
        this.ball(c, 0, 1, 17.5, wood, 3.4); this.ball(c, 0, 1, 13, glow, 2.4);
        if (lit) this.flat(c, [[-9, 8], [-8, -8, 7, -9], [-3, -6, -3, 9]], "#fff6cf");
        for (const x of [-4.4, 4.4]) this.line(c, [[x, -10.6], [x, 12.6]], wood, 2.2); for (const y of [-3.4, 5.4]) this.line(c, [[-12, y], [12, y]], wood, 2.2);
        // door with its curtain
        this.at(c, -9, 10, 0.1, () => {
          this.shape(c, [[-17, 24], [17, 24], [17, 55], [-17, 55]], wood, 3.4); this.flat(c, [[-12.5, 28], [12.5, 28], [12.5, 55], [-12.5, 55]], lit ? "#ffcf6a" : "#2c1a28");
          if (lit) this.flat(c, [[-12.5, 49], [12.5, 45], [12.5, 55], [-12.5, 55]], "#e08a3a");
          const f = Math.sin(now * 2.1) * 1.6 + (this.state === "attack" ? 5 : hurt ? 3 : 0), red = P.cloth;
          for (const [x, w, k] of [[-14, 14, 1], [0, 14, 0.6]]) { this.shape(c, [[x, 25], [x + w, 25], [x + w - f * k, 44], [x + w / 2 - f * k, 46.5, x - f * k, 44]], this.cel(-14, 0, 14, 0, "#9c2424", red, 0.3), 2.6); }
          this.line(c, [[-0.5 - f * 0.2, 30], [-1 - f * 0.3, 37, 3.4 - f * 0.5, 40.4], [7 - f * 0.4, 41, 7.4 - f * 0.2, 35.4], [7, 28.6, 0, 28.6], [-7.6, 29, -7.4 - f * 0.2, 35.6], [-7 - f * 0.4, 40, -2.4 - f * 0.5, 42]], "#fff6e0", 2.5);      // の, written for guests who come from the front
          this.shape(c, [[-19, 21.5], [19, 21.5], [19, 26], [-19, 26]], "#8a5a36", 3);
        });
        // tiled roof
        const jump = this.state === "hit" ? Math.sin(clamp(this.t / 0.3, 0, 1) * Math.PI) * 5 : 0; c.translate(0, -jump - 9); c.scale(0.95, 1);
        this.shape(c, [[-52, -43], [0, -26, 52, -43], [46, -35], [0, -19, -46, -35]], wood, 3.4);
        const slate = "#5c7f9e", deep = "#34506e";
        this.shape(c, [[-27, -73], [27, -73], [34, -52, 63, -50], [60, -41, 52, -38], [0, -22, -52, -38], [-60, -41, -63, -50], [-34, -52, -27, -73]], this.cel(-60, 0, 60, 0, deep, slate, 0.36), 4);
        for (const [x0, x1, y] of [[-17, -33, -36], [-6, -12, -32], [6, 12, -32], [17, 33, -36]]) this.line(c, [[x0, -70], [x0 * 1.2, -50, x1, y]], "#22364e", 2.4);
        this.line(c, [[-43, -52], [0, -40, 43, -52]], "#22364e", 2); this.line(c, [[-34, -61], [0, -54, 34, -61]], "#22364e", 2);
        for (const x of [-44, -23, 0, 23, 44]) { const y = -31 - x * x * 0.0042; this.ball(c, x, y + 1.4, 4.6, "#86a9c4", 2.6); dot(this, c, x, y + 1.4, 1.5, deep); }
        this.shape(c, [[-33, -78], [33, -78], [31, -70], [-31, -70]], deep, 3.6); this.line(c, [[-28, -75.4], [28, -75.4]], "#86a9c4", 2);
        for (const s of [-1, 1]) this.shape(c, [[s * 29, -69], [s * 38, -71, s * 38, -84], [s * 30, -84, s * 28, -78]], slate, 3.2);
        this.line(c, [[20, -68], [27, -53, 44, -48]], "#a9c8dc", 2.6);
      });
      // the lantern swings from the back eave
      const hook = onShell(-57, -57), sw = Math.sin(now * 2.2) * 0.12 * (1 + (1 - live) * alive) + (this.state === "attack" ? -Math.sin(roll) * 0.8 : 0), lh = Math.min(hook[1], -13), la = out ? lerp(0, 1.5, e) : sw + r.torso * 0.5;
      this.at(c, out ? lerp(hook[0], hook[0] - 6, e) : hook[0], out ? Math.min(hook[1], -10) : hook[1], la, () => {
        this.line(c, [[0, 0], [0, 7]], INK, 3); const lit = !out;
        if (lit && this.mode === "ink") { c.globalAlpha = this.alpha * 0.2; dot(this, c, 0, 18, 22, "#ffd873"); c.globalAlpha = this.alpha; }
        this.shape(c, [[-7, 9], [-13, 18, -7, 27], [7, 27], [13, 18, 7, 9]], this.cel(-10, 0, 10, 0, lit ? "#e07a2a" : "#5a3f4a", lit ? "#ffdf8a" : "#8b7280", 0.34), 3.2);
        for (const y of [14, 18.5, 23]) this.line(c, [[-9, y], [0, y + 2, 9, y]], lit ? "#c8642a" : "#4a3340", 1.6);
        this.shape(c, [[-6, 6], [6, 6], [6, 10], [-6, 10]], "#2a1c26", 2.4); this.shape(c, [[-6, 26], [6, 26], [6, 30], [-6, 30]], "#2a1c26", 2.4);
      });
      if (!inside) head();
    };
    if (out) world(this, c, S.r, paint); else paint();
    if (this.state === "attack") {
      dust(this, c, [[-40, -7, 12, -44, -10], [-62, -7, 9, -40, -16], [-14, -7, 9, -20, -5], [16, -6, 7, 18, -5]], (this.t - 0.2) / 0.34, "#fff1d6", "#cbb795");
      smack(this, c, 158, -90, (this.t - 0.215) / 0.17, "#ffffff", "#ffd95a");
    }
    if (out) world(this, c, S.r, () => dust(this, c, [[-120, -8, 13, -34, -10], [-60, -7, 11, 26, -7], [-146, -6, 9, -26, -7]], (this.t - 0.62) / 0.5, "#fff1d6", "#cbb795"));
  },
});

/* ===== Suzume: the sparrow of the two boxes, now in the hotel trade ===== */
defineFoe({
  id: "suzume", level: "n5", temper: "quick", name: "雀", sub: "SUZUME · THE SPARROW HOSTESS", call: "HER", size: 1.06,
  intro: "Her tongue was cut short, and so was her patience. Guests may choose between two boxes. You misread the label, so here comes the large one.",
  colors: { foe: "#e0693c", deep: "#6e2a14", glow: "#ffe3c4", slab: "#7a2c1c", under: "#33456e", name: "#fff3dc" },
  palette: { robe: "#a9592f", trim: "#f3b544", skin: "#f6e6c8", helm: "#7c3a1e", crest: "#f3b544", cloth: "#dc3d26" },
  crest: [
    { fill: "#a9592f", d: "M50-2Q96 0 98 48 96 96 50 98 4 96 2 48 4 0 50-2Z" },
    { fill: "#f6e6c8", stroke: "#140d1c", "stroke-width": "3", d: "M8 50Q8 34 30 40L50 50 70 40Q92 34 92 50 92 84 50 90 8 84 8 50Z" },
    { fill: "#8a4322", d: "M50 8Q92 10 94 44 80 40 68 46L50 60 32 46Q20 40 6 44 8 10 50 8Z" },
    { fill: "#fff8ea", stroke: "#140d1c", "stroke-width": "3", d: "M4 34Q6-6 50-6 94-6 96 34 74 14 50 14 26 14 4 34Z" },
    { fill: "#fff8ea", stroke: "#140d1c", "stroke-width": "3", d: "M46-4Q24-8 24-24 42-24 50-8 58-24 76-24 76-8 54-4 54 4 46 4 46-4Z" },
    { fill: "#33538f", d: "M22 8a4 4 0 1 0 .1 0ZM36 0a4 4 0 1 0 .1 0ZM64 0a4 4 0 1 0 .1 0ZM78 8a4 4 0 1 0 .1 0Z" },
    { fill: "#140d1c", d: "M20 62A8 8 0 1 0 20 78 8 8 0 1 0 20 62ZM80 62A8 8 0 1 0 80 78 8 8 0 1 0 80 62ZM38 78H62L58 96H42Z" },
    { fill: "#fffdf4", stroke: "#140d1c", "stroke-width": "3.4", d: "M32 34A12 12 0 1 0 32 58 12 12 0 1 0 32 34ZM68 34A12 12 0 1 0 68 58 12 12 0 1 0 68 34Z" },
    { fill: "#140d1c", d: "M36 42A5.4 5.4 0 1 0 36 53 5.4 5.4 0 1 0 36 42ZM64 42A5.4 5.4 0 1 0 64 53 5.4 5.4 0 1 0 64 42ZM16 32 44 42 43 47 15 38ZM84 32 56 42 57 47 85 38Z" },
    { fill: "#f3b544", stroke: "#140d1c", "stroke-width": "3", d: "M36 62Q50 48 64 62 60 74 50 82 40 74 36 62Z" },
    { fill: "#140d1c", d: "M37 62Q50 68 63 62 60 67 50 69 40 67 37 62Z" },
  ],
  // hx, hy: middle of the round body · w, o: near and far wing tip and ba, bd: the box round her shoulders (direction, distance), all seen from there
  // bt: extra turn of the box · open: its lid · puff: feathers on end · beak: how far open
  build: { leg: [16, 16], arm: [20, 20], spine: 20, neck: 0, chains: [], gap: 134, size: 1.02, hop: 64, drop: [84, -6, 0.1] },
  poses: {
    idle:   more({ ba: -2.98, bd: 64, bt: 0, open: 0.58, puff: 0, beak: 0 }, 4, -62, 0.04, 0, -30, 24, 0, 20, 0, -10, 0, 60, -22),
    coil:   more({ ba: -2.05, bd: 82, bt: 0, open: 0.05, puff: 0.7, beak: 0.3 }, -14, -52, -0.24, -0.1, -34, -62, 0, 8, 0, -28, 0, -16, -62),
    dash:   more({ ba: -1.42, bd: 90, bt: 0, open: 0.1, puff: 0.4, beak: 0.7 }, 4, -66, 0.1, 0.1, 6, -70, 0, 14, -12, -18, -8, 22, -68),
    strike: more({ ba: -0.42, bd: 106, bt: 0.1, open: 0.5, puff: 0.3, beak: 1 }, 6, -58, 0.42, -0.16, 74, -20, 0, 26, 0, -20, 0, 74, -40),
    follow: more({ ba: -0.2, bd: 104, bt: 0.1, open: 0.85, puff: 0.2, beak: 0.6 }, 8, -55, 0.46, -0.2, 74, -8, 0, 26, 0, -20, 0, 74, -28),
    hit:    more({ ba: -2.7, bd: 62, bt: -0.2, open: 0.7, puff: 1, beak: 1 }, -10, -64, -0.26, -0.2, 30, -44, 0, 18, -6, -20, 0, 42, -44),
    win:    more({ ba: -2.98, bd: 60, bt: 0, open: 0.7, puff: 0.35, beak: 0.55 }, 2, -64, -0.08, -0.06, -30, 22, 0, 17, 0, -13, 0, 68, -36),
    fall:   more({ ba: 0, bd: 80, bt: 0, open: 1, puff: 0.2, beak: 0.5 }, 0, -60, 0, 0, 40, 0, 0, 40, -4, 8, 0, 40, 0),
  },
  draw(c, S) {
    const { P } = S, out = this.state === "defeat", q = out ? clamp((this.t - 0.1) / (this.dur - 0.16), 0, 1) : 0, e = q * q * (3 - 2 * q), hurt = this.state === "hit" || out, won = this.state === "win";
    const LIE = { ...POSES.suzume.fall, hx: -68, hy: -41, torso: -1.52, head: -0.14, wx: 22, wy: 30, ox: 26, oy: -30, fx: -4, fy: -92, bx: -30, by: -98, ba: 0.02, bd: 88, open: 1, puff: 0.15 };
    const r = out && this.t >= 0.1 ? { ...mix(POSES.suzume.hit, LIE, e), px: 0, lift: 0, tilt: 0 } : S.r;
    const live = idling(this), now = calm() ? 0 : this.clock;
    const brown = P.robe, dark = "#6d3319", cream = P.skin, buff = "#cfa67c", red = P.cloth;
    // jerky like any sparrow: the head snaps from one look to the next, and now and then she hops
    const beat = now * 1.5, step = Math.floor(beat), look = [0, 0.2, 0.2, -0.16, 0.05, -0.24, 0.12, 0], snap = clamp((beat - step) * 7, 0, 1), jerk = calm() ? 0 : lerp(look[step % 8], look[(step + 1) % 8], snap) * Math.max(live, won ? 0.7 : 0);
    const hp = (now % 3.3) / 0.3, hop = hp < 1 ? Math.sin(hp * Math.PI) * 8 * live : 0, squash = out ? 0 : wave(this, 2.6) * 0.012;
    const paint = () => {
      const B0 = [r.hx, r.hy - hop], bx = (x, y) => { const p = turn([x, y], r.torso); return [B0[0] + p[0], B0[1] + p[1]]; };
      const sh = bx(0, -12), box = [sh[0] + Math.cos(r.ba) * r.bd, sh[1] + Math.sin(r.ba) * r.bd], turnBox = out ? lerp(POSES.suzume.hit.ba + 2.98, 0, e) : r.ba + 2.98 + r.torso * 0.5 + r.bt, front = r.ba > -1.6;
      if (out) { box[1] = Math.min(box[1], lerp(box[1], -24, e)) - Math.sin(e * Math.PI) * 34; box[0] = lerp(box[0], 22, e); }
      const wing = (near) => {
        const s = bx(near ? -14 : 12, -14), flap = this.state === "attack" && this.t < 0.23 ? 0 : wave(this, 2.6, near ? 0 : 1) * 2, t = [B0[0] + (near ? r.wx : r.ox), B0[1] + (near ? r.wy : r.oy) + flap], L = Math.max(24, Math.hypot(t[0] - s[0], t[1] - s[1])), a = Math.atan2(t[1] - s[1], t[0] - s[0]);
        const top = near ? brown : "#8a4624", tip = near ? "#54301f" : "#40241a", k = Math.cos(a) < 0 ? -1 : 1;
        this.at(c, s[0], s[1], a, () => {
          c.scale(1, k);
          for (const [i, l] of [[3, 0.72], [2, 0.86], [1, 0.97], [0, 1.06]]) this.at(c, L * 0.42, i * 2.6 - 2, i * 0.16 - 0.1, () => this.shape(c, [[0, -5], [L * 0.4 * l, -7.6, L * 0.62 * l, -1], [L * 0.56 * l, 5.6, 0, 5]], tip, 3.2));
          this.shape(c, [[-10, 0], [-8, -14, 8, -12], [L * 0.5, -13, L * 0.7, -4], [L * 0.66, 3], [L * 0.56, 7], [L * 0.42, 10], [L * 0.2, 14, 2, 13], [-10, 11, -10, 0]], this.cel(0, -12, 0, 13, top, hexTint(top, -0.36), 0.62), 3.8);
          this.line(c, [[L * 0.6, -6], [L * 0.52, 2, L * 0.4, 8]], cream, 3); for (const x of [0.12, 0.3]) this.line(c, [[L * x, -4], [L * x + 5, 0, L * x + 2, 5]], tip, 2.6);
        });
        return t;
      };
      const leg = (fx, fy, side) => {
        const h = bx(side * 12, 32), f = [fx, fy - hop * (fy > -1 ? 1 : 0)], skin = side > 0 ? "#f0a04a" : "#b96f34", up = out ? e : 0, a = lerp(fy < -1 ? 0.5 : 0, -1.5, up);
        this.limb(c, h, [f[0], f[1] - 4], 4.2, 3.2, skin, 1);
        this.at(c, f[0], f[1] - 3, a + (up ? wave(this, 9, side) * 0.05 * (1 - up) : 0), () => { for (const [x, y] of [[-12, 1], [13, -2.4], [17, 1]]) this.limb(c, [0, -1], [x, y], 3.2, 1.9, skin, 1); });
      };
      if (!front) this.at(c, box[0], box[1], turnBox, () => chest(this, c, r.open, out, hurt));
      if (!won) wing(false);
      leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1);
      this.at(c, B0[0], B0[1], r.torso, () => {
        // tail
        const lie = out ? (r.torso - POSES.suzume.hit.torso) * 1.25 * Math.min(1, e * 4) : 0; for (const [k, l, col] of [[0.34, 40, "#40241a"], [0.02, 44, "#54301f"], [0.18, 48, "#6d3f28"]]) this.at(c, -30, 18, Math.PI - k * 0.9 + 0.1 - lie, () => this.shape(c, [[0, -7], [l * 0.7, -7, l, -5], [l - 5, 0], [l, 5], [l * 0.6, 7, 0, 7]], col, 3.2));
        c.scale(1 + squash, 1 - squash);
        // round body; the feathers stand on end when she is cross
        const n = 26, ring = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.sin(a), k = (i % 2 ? 1 + r.puff * 0.16 : 1 - r.puff * 0.02) + r.puff * 0.03; ring.push([Math.cos(a) * (41 + s * 3) * k, (s * 40 + 1) * k]); }
        this.shape(c, r.puff > 0.12 ? ring : [ring[0], ...soft([...ring, ring[0]])], this.cel(-40, 20, 34, -12, dark, brown, 0.3), 4.4);
        for (const [x, y] of [[-26, -18], [-31, -4], [-20, -4], [-25, 9]]) this.line(c, [[x - 4, y - 3], [x, y + 4, x + 4, y - 3]], "#40241a", 2.6);
        this.flat(c, [[4, -38], [36, -30, 41, 2], [40, 32, 6, 39], [-14, 38, -17, 20], [-16, -6, 4, -38]], this.cel(-16, 10, 40, -4, buff, cream, 0.3));
        // vermilion apron
        this.shape(c, [[4, -26], [28, -25], [31, -4], [42, -1], [44, 16, 34, 30], [14, 39, -10, 33], [-22, 16, -17, -2], [0, -4]], this.cel(-18, 8, 42, -4, "#9c2320", red, 0.32), 3.6);
        this.shape(c, [[-39, -6], [-18, 0, 4, -1], [28, -1, 41.6, -5], [42, 2], [20, 7, 4, 6.4], [-20, 7, -40, 1]], "#fff1d6", 3);
        this.line(c, [[-13, 28], [12, 34, 35, 25]], "#ffd873", 2.4);
        // pocket with the scissors from the story
        if (!out && !won) this.at(c, 23, 6, 0, () => { c.scale(0.72, 0.72); this.weapon(c, 0, 0, -1.2); });
        this.shape(c, [[4, 11], [32, 10], [30, 25], [17, 29, 6, 26]], this.cel(4, 0, 32, 0, "#b52c22", "#ee5a34", 0.3), 3);
        if (!front && !out) { this.line(c, [[-28, -30], [-6, -34, -8, -4], [-16, 6, -34, 4]], INK, 9); this.line(c, [[-28, -30], [-6, -34, -8, -4], [-16, 6, -34, 4]], "#f3b544", 5); }
      });
      if (front && !out) this.at(c, box[0], box[1], turnBox, () => chest(this, c, r.open, out, hurt));
      if (out) this.at(c, box[0], box[1], turnBox, () => chest(this, c, r.open, out, hurt));
      if (!front || out) wing(true);
      const hd = bx(10, -44), H = [hd[0], hd[1]];
      this.at(c, H[0], H[1], r.torso * (out ? 1 : 0.4) + r.head + jerk, () => face(this, c, r, out, won, hurt, live));
      if (front && !out) wing(true);
      if (won) { wing(false); const t = [B0[0] + r.ox, B0[1] + r.oy + wave(this, 2.6, 1) * 2]; this.weapon(c, t[0] - 2, t[1] + 2, -1.2); }
      };

    if (out) world(this, c, S.r, paint); else paint();
    if (this.state === "attack") {
      dust(this, c, [[-20, -7, 11, -34, -8], [24, -7, 10, 26, -6], [2, -6, 8, -4, -5]], (this.t - 0.215) / 0.3, "#fff1d6", "#cbb795");
      smack(this, c, 134, -92, (this.t - 0.215) / 0.17, "#ffffff", "#ffd95a");
    }
    // loose feathers
    if ((this.state === "hit" || (out && this.t < 0.9)) && this.mode === "ink" && !calm()) for (let i = 0; i < 6; i++) {
      const t = this.t, x = [-44, 48, -30, 58, -64, -18][i] * (0.8 + t * 1.5), y = -110 - [10, 54, 60, 34, 38, 62][i] * Math.sin(Math.min(1, t * 2) * 1.57) + t * t * 60;
      const go = () => this.at(c, x, y, i * 1.1 + t * (i % 2 ? 4 : -4), () => { this.shape(c, [[-9, 0], [0, -6, 9, 0], [0, 5, -9, 0]], i % 2 ? brown : cream, 2.4); this.line(c, [[-6, 0], [6, 0]], dark, 1.4); });
      if (out) world(this, c, S.r, go); else go();
    }
  },
  /* spring scissors, forged in one piece */
  weapon(c, x, y, a) {
    const snip = this.state === "win" ? 0.1 + 0.1 * Math.abs(wave(this, 6)) : this.state === "defeat" ? 0.2 : 0.07;
    this.at(c, x, y, a, () => {
      const bow = [[4, -5], [-18, -11, -19, 0], [-18, 11, 4, 5]]; this.path(c, bow, true); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 10; c.stroke(); this.line(c, bow, "#7f8ca6", 5);
      this.line(c, [[-8, -7.6], [-15, -6, -16.6, 0]], "#d8433a", 5);
      for (const s of [1, -1]) this.at(c, 0, s * 4.6, s * snip, () => this.shape(c, [[0, -3 * s], [26, -5 * s], [46, -1 * s], [26, 4.4 * s, 12, 3 * s], [0, 3 * s]], s > 0 ? "#aab6cb" : "#eef4fa", 3));
    });
  },
});
/* the large box: wicker, lacquer, and something that should not have been let in. Origin in its middle, lid up, back to the left */
const chest = (f, c, open, out, hurt) => {
  const lift = open * 0.62 + (out || f.state === "attack" ? 0 : Math.max(0, wave(f, 1.7)) * 0.08), wick = "#dcab5c", wd = "#a06c32", lac = "#3b1c2c", now = calm() ? 0 : f.clock;
  c.scale(1.16, 1.16);
  const tenant = "#6a55a8", up = 4 + lift * 26;
  f.shape(c, [[-24, -10], [24, -10], [24, -18 - lift * 6], [-24, -20 - lift * 40]], "#1b0f22", 3.4);
  // the tenant
  f.shape(c, [[-22, -6], [-24, -14 - up * 0.7, -10, -13 - up], [2, -16 - up * 0.8, 12, -13 - up * 0.45], [18, -10, 18, -6]], f.cel(-20, 0, 16, 0, "#43347a", tenant, 0.3), 3);
  if (out) { f.ball(c, -8, -15 - up * 0.3, 7.6, "#fff6b0", 2.8); dot(f, c, -8 + wave(f, 1.6) * 2.6, -15 - up * 0.3, 3.2, INK); }
  else for (const [x, q] of [[-13, 5.4], [0, 4.6]]) { const y = -14 - up * (x < -5 ? 0.42 : 0.3), shut = blink(f, 2.7, 0.2, 1) > 0.5; f.ball(c, x, y, q, shut ? tenant : "#ffe45a", 2.4); if (!shut) dot(f, c, x + (hurt ? 0 : wave(f, 0.9) * 1.6), y + 0.6, hurt ? 1.3 : 2.2, INK); }
  f.shape(c, [[-27, -13], [27, -13], [24, 26], [-24, 26]], f.cel(-26, 0, 26, 0, wd, wick, 0.34), 4.2);
  // weave
  for (const y of [-4, 5, 14]) for (let i = 0; i < 6; i++) { const x = -21 + i * 8 + (y === 5 ? 4 : 0); if (x < 20) f.line(c, [[x - 2.6, y], [x + 2.6, y]], "#83541f", 2.6); }
  for (const s of [-1, 1]) { f.shape(c, [[s * 27, -13], [s * 19, -13], [s * 17, 26], [s * 24, 26]], lac, 3); dot(f, c, s * 21.6, -7, 1.8, "#f3b544"); dot(f, c, s * 20, 20, 1.8, "#f3b544"); }
  // the label nobody reads: 大, large
  f.shape(c, [[-11, -9], [11, -9], [11, 19], [-11, 19]], "#fff4da", 2.6);
  f.line(c, [[-7.4, 0.6], [7.4, 0]], INK, 2.8); f.line(c, [[0, -6], [0, 6, -7, 14.6]], INK, 2.8); f.line(c, [[0.4, 2], [2, 10, 7.4, 14.4]], INK, 2.8);
  // claws over the rim
  if (open > 0.1) for (const x of [-19, -15, -11, 9, 13]) f.shape(c, [[x - 2, -15], [x + 2, -15], [x + 0.4, -7 - (x > 0 ? 1 : 0)]], x > 0 ? tenant : "#8b76c8", 2);
  // lid, hinged on the side of the wearer
  f.at(c, 28, -13, lift, () => {
    f.shape(c, [[-60, -13], [3, -13], [4, 2], [-61, 2]], f.cel(-58, 0, 2, 0, lac, "#7d2b34", 0.34), 4);
    f.line(c, [[-57, -2.4], [0, -2.4]], "#f3b544", 2.4); f.line(c, [[-50, -9], [-16, -9]], "#c8645a", 2.2);
    f.shape(c, [[-34, -15], [-24, -15], [-24, 5], [-34, 5]], "#f3b544", 2.6);
  });
};
/* her face, three-quarter view: near eye large, far eye at the edge, the beak between and below */
const face = (f, c, r, out, won, hurt, live) => {
  const cream = "#fff3da", cap = "#8f4523", now = calm() ? 0 : f.clock, gape = r.beak;
  // back flap of the scarf
  f.shape(c, [[-22, -14], [-40, -6, -45, 12 + wave(f, 2.2) * 2], [-36, 10], [-33, 18], [-20, 12, -14, 2]], "#d9cdb8", 3.6);
  const j = r.puff * 5, skull = [[-31, 2], [-32, -31, 0, -32], [30, -31, 33, -3], [33 + j * 0.4, 14, 26 + j * 0.4, 21], [20, 24 - j * 0.2], [16, 29 + j], [4, 29], [-4, 32 + j], [-13, 26], [-24 - j, 26 + j * 0.6], [-25, 17], [-33 - j, 12], [-31, 2]];
  f.shape(c, skull, f.cel(-30, 8, 32, -6, "#d3b184", cream, 0.24), 4.2);
  f.flat(c, [[-29.6, 2], [-30.6, -29.6, 0, -30.6], [28.6, -29.6, 31.4, -4], [25, -13, 18, 0], [10, -15, -3, -12], [-12, -8, -15, 3], [-22, 14, -29, 11]], f.cel(-30, 0, 30, 0, "#5c2814", cap, 0.24));
  // black cheek and bib
  f.flat(c, [[-15, 10], [-14, 3, -6, 5], [1, 8, -2, 15], [-7, 20, -13, 17], [-16, 14, -15, 10]], "#23141f"); f.flat(c, [[9, 14], [20, 18, 28, 13], [27, 20, 20, 23.6], [15, 28, 10, 26], [6, 20, 9, 14]], "#23141f");
  // eyes
  for (const [x, y, q, near] of [[5, -6, 10.4, 1], [27.4, -7, 7.8, 0]]) {
    if (hurt) { if (out) cross(f, c, x, y, q * 0.55, INK, 3.4); else f.line(c, near ? [[x - 6, y - 5], [x + 5, y], [x - 6, y + 5]] : [[x + 5, y - 5], [x - 4, y], [x + 5, y + 5]], INK, 3.6); continue; }
    if (won) { f.line(c, [[x - q * 0.8, y + 3], [x, y - 9, x + q * 0.8, y + 3]], INK, 3.8); if (near) f.line(c, [[x - q * 0.8, y + 2], [x - q * 1.3, y - 2]], INK, 2.6); continue; }
    f.ball(c, x, y, q, "#fffdf6", 3.4); const shut = blink(f, 2.3, 0.16) > 0.45 && live > 0.5;
    if (shut) { f.ball(c, x, y, q, cap, 3.4); f.line(c, [[x - q * 0.8, y + 1], [x, y + 4, x + q * 0.8, y + 1]], INK, 2.6); continue; }
    dot(f, c, x + q * 0.3, y + 0.6, q * 0.56, INK); dot(f, c, x + q * 0.5, y - q * 0.24, q * 0.2, "#fff");
    // a lid with a professional smile's worth of impatience
    const l = q + 1.2, a = near ? -6.6 : -2.6, b = near ? -2.4 : -5; f.shape(c, [[x - l + 1, y + a], [x - l, y - l * 1.15, x, y - l], [x + l, y - l * 1.15, x + l - 1, y + b]], cap, 2.8);
    if (near) { f.line(c, [[x - l, y - 4], [x - l - 5, y - 7]], INK, 2.8); f.line(c, [[x - l + 1, y - 7], [x - l - 3, y - 11]], INK, 2.6); }
  }
  // stubby beak, and what the scissors left of the tongue
  f.at(c, 13, 7, gape * 0.55, () => f.shape(c, [[-3, -1], [12, 0, 22, 3], [14, 9, 4, 8], [-2, 6, -3, -1]], "#c9792a", 3));
  if (gape > 0.15) { f.flat(c, [[11, 6], [30, 8], [24, 10 + gape * 7], [13, 8 + gape * 3]], "#5a1520"); f.shape(c, [[14, 8], [21, 7 + gape * 2, 23, 9 + gape * 4], [20, 11 + gape * 5, 14, 8 + gape * 2]], "#f0708a", 2); }
  f.at(c, 13, 5, -gape * 0.16, () => { f.shape(c, [[-5, 1], [-2, -9, 9, -8], [20, -6, 29, 4], [18, 7, 8, 5], [0, 5, -5, 1]], f.cel(0, -8, 4, 6, "#ffc85a", "#d98a2c", 0.6), 3.4); f.line(c, [[7, -3], [10.4, -2]], INK, 2); });
  // headscarf, knotted above the brow
  f.shape(c, [[-33, 4], [-37, -35, 0, -36], [20, -36, 28, -21], [14, -27, 0, -23], [-16, -19, -20, 0], [-25, 6, -33, 4]], f.cel(-32, 0, 26, 0, "#cfc4b6", "#fffaf0", 0.26), 4);
  for (const [x, y] of [[-26, -8], [-22, -21], [-10, -28], [4, -31]]) dot(f, c, x, y, 2.7, "#33538f");
  const flap = wave(f, 3.1) * 0.1 + (hurt ? 0.5 : 0);
  for (const s of [-1, 1]) f.at(c, 15, -31, s * (0.55 + flap), () => f.shape(c, [[-3.4, 2], [-8, -10, -4, -19], [5, -16, 4, 2]], s < 0 ? "#fffaf0" : "#e2d6c2", 3.2));
  f.ball(c, 15, -31, 5.4, "#fffaf0", 3.2);
};
}
