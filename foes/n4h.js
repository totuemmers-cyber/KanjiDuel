/* ============================================================
   Kanji Duel — more N4 enemies on the bridge in the rain: Amefuri (the rain child), Funayurei (the ghost with the ladle)
   Both carry extra numbers in their poses; draw and weapon are called with the Fighter as `this`.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const oval = (f, c, x, y, w, h, a, fill, ink) => { c.beginPath(); c.ellipse(x, y, w, h, a, 0, Math.PI * 2); if (ink) f.shape(c, null, fill, ink); else f.flat(c, null, fill); };
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
/* the ground's own frame, whatever the body does */
const world = (f, c, r, draw) => { c.save(); c.rotate(-r.tilt); c.translate(-f.offset(r), -r.lift); draw(); c.restore(); };
/* how far the figure has moved since the blow: water spilled there stays there */
const since = (f, r) => f.offset({ ...r, dash: 1, px: 5 }) - f.offset(r);
/* several balls with one common outline: clouds and foam; [x, y, radius] */
const heap = (f, c, list, col, ink = 7) => { for (const [x, y, s] of list) if (s > 0.6) f.ball(c, x, y, s, col, Math.min(ink, s)); for (const [x, y, s] of list) if (s > 0.6) { c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); f.flat(c, null, col); } };
/* foam: the same with a lit upper side */
const foam = (f, c, list) => { heap(f, c, list, "#a9dbe0"); for (const [x, y, s] of list) if (s > 2) oval(f, c, x + s * 0.12, y - s * 0.2, s * 0.86, s * 0.78, 0, "#f6fffb"); };
/* a drop with an ink edge, l long, falling along dx,dy */
const drop = (f, c, x, y, dx, dy, w, col) => {
  if (f.mode !== "ink" || w < 0.6) return;
  const a = Math.atan2(dy, dx), X = x + dx, Y = y + dy;
  for (const [q, k] of [[w + 1.3, INK], [w, col]]) { const l = Math.hypot(dx, dy) + q * 1.5; c.beginPath(); c.arc(X, Y, q, a - 1.85, a + 1.85); c.lineTo(X - Math.cos(a) * l, Y - Math.sin(a) * l); c.closePath(); c.fillStyle = k; c.fill(); }
};

/* ===== Amefuri: umbrella for a hat, puddle for a toy ===== */
const RAIN = "#4fb8ff", DEEP = "#1f5fb4", NIGHT = "#1a2f63", STRAW = "#f3c94e", STRAW2 = "#b17c28", PALE = "#dff4ff", BAMBOO = "#e6c98a";
const BR = 60, BH = 45;
/* the umbrella, seen a little from below: inside first, the head goes between, then the outside */
const ribs = (spin) => Array.from({ length: 12 }, (_, i) => { const a = (spin + 0.26 + i * Math.PI / 6) % (Math.PI * 2); return a < 0 ? a + Math.PI * 2 : a; }).sort((a, b) => a - b);
const inside = (f, c, spin, ry) => {
  const R = ribs(spin), at = (a, u = 1) => [Math.cos(a) * BR * u, -Math.sin(a) * ry * u], pts = [at(R[0])];
  for (let i = 1; i <= 12; i++) { const a = R[i % 12], b = R[i - 1], m = (b + (i === 12 ? a + Math.PI * 2 : a)) / 2; pts.push([...at(m, 0.93), ...at(a)]); }
  f.shape(c, pts, "#12264f", 4.4);
  for (const a of R) f.line(c, [[0, -ry * 0.5], at(a)], a > Math.PI ? "#c49a56" : "#6b5a52", 2);
  f.line(c, Array.from({ length: 11 }, (_, i) => at(Math.PI + 0.1 + i * (Math.PI - 0.2) / 10, 0.7)), "#c49a56", 1.4);
};
const outside = (f, c, spin, ry) => {
  const near = ribs(spin).filter((a) => a < Math.PI), at = (a, u) => [Math.cos(a) * BR * u, -Math.sin(a) * ry * u - BH * (1 - u) - 6 * Math.sin(u * Math.PI)];
  const rim = [], stops = [0, ...near, Math.PI];
  for (let i = 1; i < stops.length; i++) rim.push([...at((stops[i] + stops[i - 1]) / 2, 0.92), ...at(stops[i], 1)]);
  f.shape(c, [[-BR, 0], [-31, -BH / 2 - 12, -4, -BH], [4, -BH], [31, -BH / 2 - 12, BR, 0], ...rim], f.cel(-BR, 6, BR, -6, DEEP, RAIN, 0.36), 4.6);
  const band = (u0, u1, a0, a1, col) => { const p = []; for (let i = 0; i <= 8; i++) p.push(at(lerp(a0, a1, i / 8), u0)); for (let i = 8; i >= 0; i--) p.push(at(lerp(a0, a1, i / 8), u1)); f.flat(c, p, col); };
  band(0.4, 0.66, 0.04, Math.PI - 0.04, "#fbfdff"); band(0.4, 0.66, 1.86, Math.PI - 0.04, "#a9c3e6");
  const torn = (spin + 0.26 + Math.PI / 3) % (Math.PI * 2);              // one panel has lost its paper
  if (torn > 0.05 && torn < Math.PI - 0.6) { f.flat(c, [at(torn + 0.02, 0.97), at(torn + 0.06, 0.74), at(torn + 0.2, 0.82), at(torn + 0.3, 0.7), at(torn + 0.48, 0.8), at(torn + 0.5, 0.97)], "#12264f"); f.line(c, [at(torn + 0.26, 0.74), at(torn + 0.26, 0.98)], BAMBOO, 1.6); }
  for (const a of near) { f.line(c, [at(a, 0.1), at(a, 0.55), at(a, 1)], "#123f86", 1.8); const p = at(a, 1); f.ball(c, p[0], p[1], 1.9, BAMBOO, 2.4); }
  f.flat(c, [[8, -BH - 1], [26, -BH / 2 - 11, 44, -16], [26, -BH / 2 - 6, 8, -BH - 1]], "#b9e6ff");
  // paper cap; the handle went missing long ago
  f.shape(c, [[-9, -BH + 5], [-6, -BH - 7], [6, -BH - 7], [9, -BH + 5], [0, -BH + 9, -9, -BH + 5]], NIGHT, 3.6);
  f.line(c, [[-7.4, -BH + 0.4], [0, -BH + 4, 7.4, -BH + 0.4]], STRAW, 2.2);
};
/* water running off the rim; far = the half behind the head */
const curtain = (f, c, spin, ry, turn, far) => {
  if (f.mode !== "ink") return;
  ribs(spin).forEach((a, i) => {
    const x = Math.cos(a) * BR, y = -Math.sin(a) * ry; if (far !== a > Math.PI || (!far && Math.abs(x) < 34)) return;
    const e = calm() ? 0.3 : (f.clock * 1.5 + i * 0.37) % 1, l = 5 + e * 7;
    f.at(c, x, y, -turn, () => { drop(f, c, 0, 3 + e * e * 34, 0, l * 0.7, 2.8 * Math.min(1, (1 - e) * 4), "#aee6ff"); });
  });
};
/* its own cloud, with its own opinion; mood: 0 sulky, 1 thunder, 2 pleased, 3 finished */
const cloud = (f, c, x, y, k, mood) => f.at(c, x, y, 0, () => {
  c.scale(k, k);
  const lo = mood === 1 ? "#4a5a96" : "#8ba6d6", hi = mood === 1 ? "#8fa2d4" : "#e9f4ff", b = wave(f, 2.2) * 1.2;
  heap(f, c, [[-24, 3, 12], [25, 4, 11], [-10, -8 + b, 15], [10, -7 - b, 14], [0, 6, 13]], lo, 8 / Math.sqrt(k));
  for (const [X, Y, s] of [[-23, -0.5, 9.4], [25, 0.6, 8.4], [-9, -11 + b, 12.4], [11, -10 - b, 11.4], [0, 0, 10]]) oval(f, c, X, Y, s, s * 0.92, 0, hi);
  for (const s of [-1, 1]) {
    const X = 4 + s * 8;
    if (mood === 3) f.line(c, [[X - 3, -2], [X, 1, X + 3, -2]], INK, 2.4);
    else if (mood === 2) f.line(c, [[X - 3.4, -1], [X, -6, X + 3.4, -1]], INK, 2.6);
    else { oval(f, c, X, -2, 2.4, 3.2, 0, INK); f.line(c, [[X + s * 4.6, -8.6], [X - s * 3, -5.6]], INK, 2.4); }
  }
  f.line(c, mood === 2 ? [[1, 3], [4, 6, 7, 3]] : [[0, 6], [4, 2.6, 8, 6]], INK, 2.2);
});
defineFoe({
  id: "amefuri", level: "n4", temper: "quick", name: "雨降", sub: "AMEFURI · THE RAIN CHILD", call: "IT", size: 1.08,
  intro: "Umbrella, lantern, raincoat: the only one here dressed for the weather. It is the weather. And it has just found a puddle with you in it.",
  colors: { foe: "#4fb8ff", deep: "#17498f", glow: "#d9f3ff", slab: "#17498f", under: "#101a33", name: "#fff3c4" },
  palette: { robe: "#4fb8ff", trim: "#fbfdff", skin: "#ffdcb6", helm: "#1a2f63", crest: "#f3c94e", cloth: "#1f5fb4" },
  crest: [
    { fill: "#f3c94e", stroke: "#140d1c", "stroke-width": "3", d: "M22 74 78 74 96 100H4Z" },
    { fill: "#12264f", stroke: "#140d1c", "stroke-width": "3", d: "M-8 28Q50 6 108 28 92 48 50 49 8 48-8 28Z" },
    { fill: "#1a2f63", d: "M18 34H82L84 62 72 78H28L16 62Z" },
    { fill: "#ffdcb6", stroke: "#140d1c", "stroke-width": "2.6", d: "M23 34H77Q82 62 72 76 62 90 50 90 38 90 28 76 18 62 23 34Z" },
    { fill: "#b77f8c", d: "M24 34H76L79 50Q50 40 21 50Z" },
    { fill: "#4fb8ff", stroke: "#140d1c", "stroke-width": "3", d: "M-10 28Q12-4 44-21H56Q88-4 110 28L98 25 80 24 65 18 50 21 35 18 20 24 2 25Z" },
    { fill: "#fff", d: "M27-9Q50-18 73-9L89 5Q50-10 11 5Z" },
    { fill: "#1f5fb4", d: "M-8 27Q12-4 44-20L20 23 2 25Z", opacity: ".55" },
    { fill: "#1a2f63", stroke: "#140d1c", "stroke-width": "2", d: "M40-14 44-25H56L60-14Q50-9 40-14Z" },
    { fill: "#fff", stroke: "#140d1c", "stroke-width": "2.6", d: "M36 40A9.5 11.5 0 1 0 36 63 9.5 11.5 0 1 0 36 40ZM65 40A9 11.5 0 1 0 65 63 9 11.5 0 1 0 65 40Z" },
    { fill: "#1f7fe0", d: "M38 44A6.4 8 0 1 0 38 60 6.4 8 0 1 0 38 44ZM63 44A6.4 8 0 1 0 63 60 6.4 8 0 1 0 63 44Z" },
    { fill: "#fff", d: "M40 45A2.8 3 0 1 0 40 51 2.8 3 0 1 0 40 45ZM65 45A2.8 3 0 1 0 65 51 2.8 3 0 1 0 65 45Z" },
    { fill: "#7d1020", stroke: "#140d1c", "stroke-width": "2.4", d: "M32 67Q50 73 68 67 66 84 50 84 34 84 32 67Z" },
    { fill: "#fff", d: "M35 69 45 71V76L37 75ZM52 71.4 65 69 63 75 52 76.4Z" },
  ],
  build: { leg: [18, 18], arm: [18, 18], spine: 31, neck: 21, chains: [], gap: 146, size: 1, hop: 62, drop: [40, -11, 0.1] },
  poses: {
    idle:   more(pose(0, -35, 0.05, -0.02, 30, -52, -0.5, 12, 0, -12, 0, -28, -46), { cx: 58, cy: -166, ht: -0.1, hu: 0 }),
    coil:   more(pose(-8, -24, 0.3, 0.02, 16, -34, -0.7, 15, 0, -19, 0, -36, -26), { cx: 68, cy: -148, ht: 0.14, hu: 0 }),
    dash:   more(pose(0, -42, 0.06, -0.06, 32, -76, -0.9, 16, -18, -10, -14, -34, -76), { cx: -50, cy: -178, ht: -0.12, hu: 7 }),
    strike: more(pose(2, -24, 0.2, -0.1, 34, -62, -1.0, 23, 0, -19, 0, -34, -60), { cx: -40, cy: -166, ht: -0.12, hu: 9 }),
    follow: more(pose(2, -28, 0.1, -0.08, 34, -66, -1.05, 22, 0, -18, 0, -34, -66), { cx: -36, cy: -164, ht: -0.12, hu: 0 }),
    hit:    more(pose(-10, -34, -0.34, -0.1, 24, -68, -1.0, 16, -9, -16, 0, -42, -60), { cx: 46, cy: -170, ht: -0.34, hu: 10 }),
    win:    more(pose(0, -36, -0.06, -0.04, 32, -78, -0.95, 12, 0, -12, 0, -33, -76), { cx: 54, cy: -168, ht: -0.08, hu: 0 }),
    fall:   more(pose(8, -34, 0.04, 0.02, 30, -50, 0, 13, -9, -3, 2, 32, -66), { cx: -26, cy: -122, ht: 0, hu: 0 }),
  },
  weapon(c, x, y, a) {                                                  // paper lantern on a stick, drops painted on it
    const dead = this.state === "defeat", lit = !dead, l = 22, tip = [x + Math.cos(a) * l, y + Math.sin(a) * l];
    this.at(c, x, y, a, () => { this.shape(c, [[-9, -1.8], [l + 2, -1.6], [l + 2, 1.6], [-9, 1.8]], "#8a5a34", 3); });
    const hang = dead ? a - 1.45 : -this.rig().tilt + wave(this, 2.1) * 0.12 - (this.state === "attack" ? 0.5 * Math.sin(span(this.t, 0.05, 0.6) * Math.PI) : 0);
    this.at(c, tip[0], tip[1], hang, () => {
      if (lit && this.mode === "ink") for (const [s, o] of [[26, 0.16], [19, 0.22]]) { c.globalAlpha = this.alpha * o; oval(this, c, 0, 18, s, s, 0, "#ffe9a0"); } c.globalAlpha = this.alpha;
      this.line(c, [[0, 0], [0, 6]], INK, 2.2);
      this.shape(c, [[-7, 8], [-15, 18, -7, 29], [7, 29], [15, 18, 7, 8]], this.cel(-11, 0, 11, 0, lit ? "#e8a24a" : "#6f6a80", lit ? "#fff0b4" : "#a9a6b8", 0.3), 3.6);
      for (const q of [13, 18.5, 24]) this.line(c, [[-10, q], [0, q + 2, 10, q]], lit ? "#d99a4e" : "#77738a", 1.2);
      this.flat(c, [[2, 11], [8, 19, 6, 22], [2, 27, -2, 22], [-4, 19, 2, 11]], lit ? "#2f8fe6" : "#3f5f8e");
      for (const q of [5, 28]) this.shape(c, [[-6.6, q], [6.6, q], [6.6, q + 4], [-6.6, q + 4]], NIGHT, 2.8);
    });
  },
  draw(c, S) {
    const r = S.r, { P } = S, skin = P.skin, dim = "#c98d86", t = this.t, dead = this.state === "defeat", hurt = this.state === "hit" || dead, win = this.state === "win", hits = this.state === "attack", off = this.offset(r);
    const spin = hits ? Math.PI * 3 * easeOut(span(t, 0.07, 0.62)) : 0, turn = r.torso * 0.4 + r.head;
    // stamping in puddles: one foot, then the other
    const beat = calm() || !(this.state === "idle" || win) ? 0.99 : (this.clock * (win ? 1.5 : 0.55)) % 1, side = Math.floor(this.clock * (win ? 1.5 : 0.55)) % 2, up = beat < 0.34 ? Math.sin(beat / 0.34 * Math.PI) * 13 : 0;
    const F = [r.fx, r.fy - (side ? up : 0)], K = [r.bx, r.by - (side ? 0 : up)], bob = up * 0.12;
    const big = dead ? 1 + span(t, 0.2, 0.7) * 0.75 : clamp(1 + r.lift / 24, 0, 1);
    world(this, c, r, () => {
      const x = off + (dead ? -46 * span(t, 0.1, 0.7) : 0);
      if (big > 0.05) { oval(this, c, x, 3, 46 * big, 8 * big, 0, "#1c5cae", 3.6); oval(this, c, x + 2, 2.4, 40 * big, 5.4 * big, 0, RAIN); this.line(c, [[x - 24 * big, 1], [x - 4, -1.6 * big, x + 20 * big, 0.6]], PALE, 1.8); }
      if (this.mode === "ink" && beat > 0.34 && beat < 0.8) {
        const e = (beat - 0.34) / 0.46, X = off + (side ? F[0] : K[0]) + 3; 
        for (const [vx, vy] of [[-26, 25], [-14, 36], [3, 42], [17, 34], [29, 22]]) { const y = -vy * 4 * e * (1 - e) - 1; drop(this, c, X + vx * (0.35 + e), y, vx * 0.12, -vy * (0.5 - e) * 0.3, 3 * Math.min(1, (1 - e) * 3), "#aee6ff"); }
      }
      // the cloud rains on everybody else
      const cx = off + num(r.cx, 40), cy = num(r.cy, -166) + wave(this, 1.6) * 3, mood = dead ? 3 : hits ? 1 : win ? 2 : 0, k = dead ? 1 - 0.55 * span(t, 0.1, 0.7) : 1;
      if (this.mode === "ink" && !dead) for (let i = 0; i < 9; i++) {
        const e = calm() ? (i * 0.29) % 1 : (this.clock * 1.7 + i * 0.381) % 1, X = cx - 18 + i * 5.4 + e * 16, Y = lerp(cy + 16, -6, e);
        if (hits && t > 0.1) continue;
        this.line(c, [[X, Y], [X + 2, Y + 13]], i % 3 ? "#bfeaff" : RAIN, 2.4);
        if (e > 0.88) this.line(c, [[X - 4, -4], [X + 1, 0, X + 7, -5]], "#dff4ff", 1.8);
      }
      if (dead && this.mode === "ink") { const e = calm() ? 0.4 : (this.clock * 0.8) % 1; drop(this, c, cx, lerp(cy + 10, -40, e * e), 0, 5, 2.4, "#aee6ff"); }
      cloud(this, c, cx, cy, k, mood);
    });
    const hd = [S.head[0], S.head[1] + bob], ry = 13, hx = hd[0] - 2, hy = hd[1] - 15 - num(r.hu, 0), ha = turn + num(r.ht, 0);
    const fly = dead ? span(t, 0.1, 0.62) : 0;
    const hat = (part) => {
      if (!fly) { this.at(c, hx, hy, ha, () => { if (part !== 2) { inside(this, c, spin, ry); curtain(this, c, spin, ry, ha + r.tilt, true); } if (part !== 1) { outside(this, c, spin, ry); curtain(this, c, spin, ry, ha + r.tilt, false); } }); return; }
      world(this, c, r, () => {                                          // it tumbles off and lies open, like a bowl
        const co = Math.cos(r.tilt), si = Math.sin(r.tilt), g = [off + hx * co - hy * si, r.lift + hx * si + hy * co];
        this.at(c, lerp(g[0], -103, fly), lerp(g[1], -36, fly * fly) - Math.sin(fly * Math.PI) * 34, lerp(ha + r.tilt, -2.49, fly), () => { const o = lerp(ry, 22, fly); inside(this, c, 0, o); outside(this, c, 0, o); });
      });
    };
    hat(fly ? 3 : 1);
    const leg = (s, p, col) => {
      const hip = [r.hx + s * 7, r.hy + 1 + bob], an = [p[0], p[1] - 6], kn = joint(hip[0], hip[1], an[0], an[1], 18, 18, -1);
      this.limb(c, hip, kn, 7.6, 6.4, col); this.limb(c, kn, an, 6.4, 5, col);
      this.shape(c, [[an[0] - 6, an[1] - 2], [an[0] - 7, an[1] + 6], [an[0] + 14, an[1] + 6], [an[0] + 16, an[1], an[0] + 8, an[1] - 1], [an[0] + 3, an[1] - 6, an[0] - 6, an[1] - 2]], col, 3.6);
      for (const q of [8.4, 11.6]) this.line(c, [[an[0] + q, an[1] + 2], [an[0] + q, an[1] + 5]], INK, 1.4);
    };
    const far = this.arm(c, S, -9, [r.ox, r.oy], 7.4, 5, "#1f5fb4", "#d99f88", -1);
    this.handOn(c, far.h, "#e0a78c", 6);
    leg(-1, K, "#dba287"); leg(1, F, skin);
    const near = () => { const h = this.arm(c, S, 9, [r.wx, r.wy], 7.8, 5.2, P.robe, skin, 1); if (this.holds()) this.weapon(c, h.h[0], h.h[1], r.wa); this.handOn(c, h.h, skin, 6.4); };
    // straw coat: long tier, arm, short tier
    const sw = wave(this, 2.3) * 1.4 + (hits ? -4 * Math.sin(span(t, 0, 0.7) * Math.PI) : 0);
    const tier = (y0, y1, w0, w1, n, lo, hi) => {
      const pts = [[-w0, y0], [-w1 * 0.95, lerp(y0, y1, 0.45), -w1 + sw, y1 - 3]];
      for (let i = 1; i < n * 2; i++) { const k = i / (n * 2), x = lerp(-w1, w1, k) + sw; pts.push([x, y1 + (i % 2 ? 5 : -2) + Math.sin(k * Math.PI) * 4]); }
      pts.push([w1 + sw, y1 - 3], [w1 * 0.95, lerp(y0, y1, 0.45), w0, y0]);
      this.shape(c, pts, this.cel(-w1, 0, w1, 0, lo, hi, 0.34), 4);
      for (let i = 1; i < n; i++) { const k = i / n; this.line(c, [[lerp(-w0, w0, k), y0 + 5], [lerp(-w1, w1, k) + sw, y1 + Math.sin(k * Math.PI) * 3]], STRAW2, 1.8); }
    };
    this.at(c, r.hx, r.hy + bob, r.torso, () => {
      this.shape(c, [[-13, -10], [-17, 8], [0, 12, 18, 8], [13, -10]], this.cel(-16, 0, 17, 0, DEEP, P.robe, 0.4), 3.8);
      tier(-32, 0, 9, 24, 6, "#c08a2e", "#e9b93f");
    });
    near();
    this.at(c, r.hx, r.hy + bob, r.torso, () => {
      tier(-37, -17, 8, 22, 6, "#cf9a34", STRAW);
      this.line(c, [[4, -31], [7, -25], [4, -19]], "#d8413a", 2.6); this.line(c, [[7, -31], [11, -24]], "#d8413a", 2.6);
    });
    this.at(c, hd[0], hd[1], turn, () => {
      c.scale(1.14, 1.14);
      const shut = !hurt && !calm() && this.clock % 3.1 < 0.12;
      this.shape(c, [[0, -19], [-24, -20, -23, -2], [-24, 8, -19, 15], [-14, 12], [-10, 17], [0, 12]], this.cel(-20, 0, 0, 0, P.helm, "#33539a", 0.6), 3.8);
      this.shape(c, [[-10, -15], [6, -20, 17, -13], [21.4, -3, 19.6, 5], [17, 16.6, 6, 17], [-7, 17.4, -12, 7], [-15, -2, -10, -15]], this.cel(-13, 0, 20, 0, dim, skin, 0.2), 3.8);
      this.flat(c, [[-10, -15], [6, -20, 17, -13], [20.6, -5, 20, 0], [5, -8, -13, 1], [-14, -5, -10, -15]], "#a86f84");
      oval(this, c, -5, 8.4, 4.4, 2.8, 0, "#ff9a8c"); oval(this, c, 18, 7.6, 1.8, 2.6, 0, "#ff9a8c");
      // eyes: far one smaller, near the edge
      for (const [x, w] of [[1.8, 6.1], [15, 4.1]]) {
        if (hurt) { if (dead && t > 0.4) this.line(c, [[x - w * 0.8, -1], [x, 4, x + w * 0.8, -1]], INK, 2.8); else cross(this, c, x, -0.4, w * 0.62, INK, 2.8); continue; }
        if (shut || win) { this.line(c, [[x - w * 0.85, 1.4], [x, -6.4, x + w * 0.85, 1.4]], INK, 2.8); continue; }
        oval(this, c, x, -0.6, w, 7.6, 0, "#fff", 2.4); oval(this, c, x + 0.8, 0.2, w * 0.8, 6.6, 0, "#1f7fe0"); oval(this, c, x + 0.9, 0.2, w * 0.5, 4.4, 0, "#123064"); oval(this, c, x + 0.8, 4.2, w * 0.5, 1.9, 0, "#6fd0ff");
        oval(this, c, x + w * 0.36, -3, w * 0.3, 2.3, 0, "#fff");
      }
      this.line(c, [[11, 4.6], [12.6, 6, 10.8, 6.6]], "#8f4f48", 1.6);
      if (dead) this.line(c, [[5, 11.6], [9, 9, 13, 11.4]], INK, 2.4);
      else if (hurt) this.shape(c, [[5, 12], [9.6, 6.4, 14, 11.6], [9.6, 15.6, 5, 12]], "#7d1020", 2.6);
      else {
        const g = win || hits ? 1.6 : 0;
        this.shape(c, [[-0.6, 8], [8, 11, 17.6, 7.6], [16.6, 15 + g, 8.6, 15.4 + g], [1, 15.4 + g, -0.6, 8]], "#7d1020", 2.6);
        this.flat(c, [[0.8, 9.2], [5.6, 10.2], [5.4, 12.6], [1.8, 12]], "#fff"); this.flat(c, [[8.8, 10.4], [16.2, 9.2], [15.2, 12], [9, 12.8]], "#fff");       // one tooth is missing
        if (win) this.shape(c, [[7, 13], [12, 11.6, 14.4, 13], [16, 20, 12, 21], [8, 21, 7, 13]], "#ff7f86", 2.4);
      }
      for (const [x, y, w] of [[-8, -6, 4], [-2, -9.4, 4], [9.6, -9.6, 3.4], [15.6, -7.6, 2.6]]) this.flat(c, [[x - w, -17], [x + w, -17], [x + 1, y]], P.helm);            // wet fringe
    });
    if (!fly) hat(2);
    // the puddle gets up and hits back
    if (hits && t > 0.2 && t < 0.66) {
      const h = easeOut(span(t, 0.198, 0.24)) * (1 - Math.pow(span(t, 0.33, 0.54), 2)), go = since(this, r), run = span(t, 0.23, 0.5) * 16;
      c.save(); c.translate(go + run, -r.lift);
      if (h > 0.05) {
        const q = (x, y) => [x, y * h], w = (a, b, x, y) => [a, b * h, x, y * h];
        this.shape(c, [q(16, 4), w(56, -6, 74, -58), w(86, -110, 128, -106), w(166, -100, 160, -58), w(150, -80, 132, -76), w(108, -68, 112, -34), w(116, -6, 156, 4)], this.cel(30, 0, 150, 0, DEEP, "#2f8fe6", 0.42), 4.6);
        this.flat(c, [q(84, -52), w(94, -100, 130, -98), w(150, -96, 156, -74), w(142, -88, 128, -84), w(98, -78, 100, -32), w(100, -8, 114, 2), q(86, 2), w(78, -20, 84, -52)], RAIN);
        for (const [a, b, x, y, e, g] of [[74, -40, 58, 0, 36, 2], [90, -44, 80, -2, 66, 2], [100, -92, 92, -66, 88, -40]]) this.line(c, [q(a, b), w(x, y, e, g)], PALE, 2.6);
        foam(this, c, [[92, -101, 8], [106, -108, 10], [122, -110, 11], [139, -105, 11], [152, -94, 10], [160, -79, 8.6], [163, -64, 7]].map(([x, y, s]) => [x, y * h, s * (0.5 + h * 0.5)]));
        for (const [x, y, a] of [[118, -98, 1.9], [135, -93, 1.7], [149, -80, 1.6], [159, -63, 1.5]]) this.flat(c, [[x - 5, y * h - 3], [x + 6, y * h - 5], [x + Math.cos(a) * 16, y * h + Math.sin(a) * 15]], "#f4fcff");      // the claws of the wave
      }
      const s = Math.sin(span(t, 0.2, 0.62) * Math.PI); if (s > 0.05) foam(this, c, [[22, 0, 6], [31, -2, 8], [41, 0, 6], [134, -1, 7], [145, -4, 10], [158, -3, 9], [169, 0, 6]].map(([x, y, b]) => [x, y, b * s]));
      if (this.mode === "ink" && !calm()) for (let i = 0; i < 13; i++) {
        const e = span(t, 0.2 + (i % 3) * 0.02, 0.6), a = -2.7 + i * 0.2, v = 58 + (i * 23) % 40, x = (i % 2 ? 140 : 20) + Math.cos(a) * v * e, y = (i % 2 ? -84 : -4) + Math.sin(a) * v * e * 1.3 + e * e * 120;
        if (e > 0.14 && e < 1 && y < 0) drop(this, c, x, y, Math.cos(a) * 5, Math.sin(a) * 5 + e * 9, 3.4 - e * 1.4, "#aee6ff");
      }
      c.restore();
    }
  },
});

/* ===== Funayurei: it only wants to borrow a ladle ===== */
const SEA = "#35b8a0", SEA2 = "#13706e", FOAM = "#effff7", MINT = "#a5efd8", CLOTH = "#f3f7ea", CLOTH2 = "#a3c4bd", FLESH = "#c9f2df", FLESH2 = "#78b9a8", HAIR = "#13212c", WEED = "#5f8f35", TIMBER = "#c08c52", TIMBER2 = "#7c5230";
const LADLE = 92;
const ragged = (x0, y0, x1, y1, n, d) => { const p = []; for (let i = 1; i < n * 2; i++) { const k = i / (n * 2); p.push([lerp(x0, x1, k), lerp(y0, y1, k) + (i % 2 ? d * (0.7 + (i * 7 % 5) * 0.12) : -d * 0.25)]); } return p; };
const strand = (f, c, x, y, l, bend) => {                                // seaweed with little leaves
  f.line(c, [[x, y], [x + bend, y + l * 0.5, x + bend * 0.3, y + l]], INK, 6); f.line(c, [[x, y], [x + bend, y + l * 0.5, x + bend * 0.3, y + l]], WEED, 3.4);
  for (const k of [0.35, 0.6, 0.85]) f.flat(c, [[x + bend * 0.5, y + l * k], [x + bend * 0.5 + 7, y + l * k - 2, x + bend * 0.5 + 8, y + l * k + 5], [x + bend * 0.5 + 2, y + l * k + 5, x + bend * 0.5, y + l * k]], "#86b84a");
};
const plank = (f, c, x, y, a, l, w) => f.at(c, x, y, a, () => {           // what is left of the last boat
  f.shape(c, [[0, -w], [l - 4, -w], [l + 3, -w * 0.5], [l - 6, 0], [l + 5, w * 0.4], [l - 2, w], [0, w]], f.cel(0, -w, 0, w, TIMBER, TIMBER2, 0.62), 3.8);
  f.line(c, [[4, -w * 0.2], [l * 0.6, -w * 0.45, l - 9, -w * 0.1]], "#5c3a22", 1.6); f.line(c, [[l * 0.3, w * 0.4], [l - 10, w * 0.35]], "#5c3a22", 1.4);
  for (const q of [l - 16, l - 30]) oval(f, c, q, -w * 0.45, 1.8, 1.8, 0, INK);
});
/* a face for all states; mood: "", go, hurt, win, dead */
const drowned = (f, c, mood) => {
  f.shape(c, [[-9, -13], [3, -18, 13, -13], [17, -5, 15.6, 3], [15, 13, 9, 18], [3, 20, -3, 13], [-11, 4, -9, -13]], f.cel(-9, 0, 16, -1, FLESH2, FLESH, 0.32), 3.8);
  f.flat(c, [[-6, 5], [-1, 8, 0, 15], [-7, 9, -6, 5]], "#5a9c90"); f.line(c, [[14.8, 7], [12.4, 9, 12.6, 12]], "#5a9c90", 1.6);
  for (const [x, w, s] of [[2.4, 5.2, 1], [12.4, 3.2, -1]]) {
    if (mood === "dead") { f.line(c, [[x - w * 0.8, 0], [x, 4.4, x + w * 0.8, 0]], INK, 2.4); }
    else if (mood === "hurt") cross(f, c, x, 0, w * 0.75, INK, 2.8);
    else {
      oval(f, c, x, -0.2, w, mood === "go" ? 5.8 : 5.2, 0, "#0d3538", 1.6);
      if (mood === "win") f.line(c, [[x - w * 0.6, 1.6], [x, -2.8, x + w * 0.6, 1.6]], "#f3ffc4", 2.4);
      else if (calm() || f.clock % 3.7 > 0.12) { oval(f, c, x + 0.6, 0.4, w * 0.5, 2.7, 0, "#4fe0bd"); oval(f, c, x + 0.8, 0.4, w * 0.28, 1.6, 0, "#f6ffd0"); }
    }
    if (mood !== "dead") f.line(c, s > 0 ? [[x - 5, -5.6], [x, -9, x + 4.4, -9.6]] : [[x + 2.6, -6.6], [x + 0.6, -9.4, x - 2, -9.6]], INK, 2.2);                       // brows that have given up
  }
  f.line(c, [[9, mood === "dead" ? 4 : 1], [10.6, 5, 8.6, 6]], "#5a9c90", 1.8);
  if (mood === "win") f.line(c, [[3.6, 10], [8, 14, 12.8, 9.4]], INK, 2.6);
  else if (mood === "dead") f.line(c, [[5, 11.4], [8.4, 12.8, 11.6, 11]], INK, 2.2);
  else { const g = mood ? 3.4 : 0; f.shape(c, [[4.4, 13 + g], [4.6, 8.6, 8.4, 8.6], [12, 8.6, 12, 12.6 + g], [8, 11 + g, 4.4, 13 + g]], "#0d3538", 2.2); if (mood !== "hurt") f.line(c, [[5.6, 13 + g], [5, 17 + g]], "#4fe0bd", 2); }
};
defineFoe({
  id: "funayurei", level: "n4", temper: "steady", name: "船幽", sub: "FUNAYŪREI · THE SHIP GHOST", call: "IT", size: 1.06,
  intro: "It asks every boat for a ladle, and then it sinks the boat with it. Old sailors hand it one with no bottom. You only brought a brush.",
  colors: { foe: "#6fe3c4", deep: "#125a5a", glow: "#e2fff3", slab: "#125a5a", under: "#0d1c22", name: "#f3ffe9" },
  palette: { robe: "#f3f7ea", trim: "#6fe3c4", skin: "#c9f2df", helm: "#13212c", crest: "#6fe3c4", cloth: "#35b8a0" },
  crest: [
    { fill: "#13212c", stroke: "#140d1c", "stroke-width": "3", d: "M50-10Q92-10 88 44L98 100H2L12 44Q8-10 50-10Z" },
    { fill: "#f3f7ea", stroke: "#140d1c", "stroke-width": "3", d: "M14 100 36 80 50 94 64 80 86 100Z" },
    { fill: "#c9f2df", stroke: "#140d1c", "stroke-width": "2.6", d: "M26 22H74Q78 48 72 66 62 90 50 90 38 90 28 66 22 48 26 22Z" },
    { fill: "#78b9a8", d: "M27 22H36Q32 50 40 82 32 74 28 66 23 48 27 22ZM73 60 64 66 63 78Q70 70 73 60Z" },
    { fill: "#13212c", d: "M50-6Q88-4 82 40L84 74 76 58 72 26 50 18 28 26 24 58 16 74 18 40Q12-4 50-6Z" },
    { fill: "#f3f7ea", stroke: "#140d1c", "stroke-width": "3", d: "M14 19Q50 10 86 19V28Q50 19 14 28ZM26 23 50-18 74 23Q50 16 26 23Z" },
    { fill: "#0d3538", stroke: "#140d1c", "stroke-width": "2", d: "M38 37A8.5 10 0 1 0 38 57 8.5 10 0 1 0 38 37ZM62 37A8.5 10 0 1 0 62 57 8.5 10 0 1 0 62 37Z" },
    { fill: "#4fe0bd", d: "M39 42A4.6 5.4 0 1 0 39 53 4.6 5.4 0 1 0 39 42ZM61 42A4.6 5.4 0 1 0 61 53 4.6 5.4 0 1 0 61 42Z" },
    { fill: "#f6ffd0", d: "M39 45A2.4 2.8 0 1 0 39 50.6 2.4 2.8 0 1 0 39 45ZM61 45A2.4 2.8 0 1 0 61 50.6 2.4 2.8 0 1 0 61 45Z" },
    { fill: "#13212c", d: "M26 38Q34 30 46 29L46 32.6Q36 34 28 41ZM74 38Q66 30 54 29L54 32.6Q64 34 72 41Z" },
    { fill: "#0d3538", stroke: "#140d1c", "stroke-width": "2", d: "M41 78Q41 66 50 66 59 66 59 78 50 72 41 78Z" },
    { fill: "#6d9c3c", stroke: "#140d1c", "stroke-width": "2", d: "M76 10Q90 22 82 38 94 48 86 64L80 60Q84 50 76 40 82 26 72 16Z" },
  ],
  build: { leg: [30, 30], arm: [30, 30], spine: 45, neck: 22, chains: [[1.2, -9, 9, 8.6, 0.03]], gap: 172, size: 1, hop: 14, drop: [120, -4, 3.12] },
  poses: {
    idle:   more(pose(-4, -66, 0.08, 0.06, 26, -76, -0.86, 34, 0, -44, 0, 0, 0), { roll: 1, tip: 0 }),
    coil:   more(pose(-18, -60, -0.28, 0.24, 6, -124, -2.35, 32, 0, -54, 0, 0, 0), { roll: -1, tip: 0 }),
    dash:   more(pose(4, -62, 0.18, -0.02, 32, -128, -1.75, 40, 0, -58, 0, 0, 0), { roll: -1, tip: 0 }),
    strike: more(pose(20, -56, 0.38, -0.2, 76, -82, 0.1, 50, 0, -56, 0, 0, 0), { roll: -1, tip: 1 }),
    follow: more(pose(21, -54, 0.44, -0.2, 76, -74, 0.2, 50, 0, -58, 0, 0, 0), { roll: -1, tip: 1 }),
    hit:    more(pose(-14, -62, -0.36, -0.2, 14, -98, -1.25, 32, 0, -50, 0, 0, 0), { roll: 1, tip: 0 }),
    win:    more(pose(-4, -68, -0.04, -0.06, 26, -96, -0.72, 34, 0, -44, 0, 0, 0), { roll: -1, tip: 1 }),
    fall:   more(pose(0, -60, 0, 0, 20, -80, 0, 34, 0, -44, 0, 0, 0), { roll: 1, tip: 0 }),
  },
  weapon(c, x, y, a, o = {}) {                                          // the ladle: a tub on a pole
    const dead = this.state === "defeat", k = num(o.roll, 1), roll = Math.abs(k) < 0.34 ? (k < 0 ? -0.34 : 0.34) : k, L = LADLE;
    if (dead) y -= Math.max(0, 2 + Math.max(y + Math.sin(a) * (L + 6), y - Math.sin(a) * 30));      // tumbling, but never through the planks
    this.at(c, x, y, a, () => {
      this.shape(c, [[-32, -3.4], [L - 12, -3], [L - 12, 3], [-32, 3.4]], this.cel(0, -3, 0, 4, TIMBER, TIMBER2, 0.55), 3.8);
      for (const q of [-22, 38]) this.line(c, [[q, 0], [q + 16, -0.4]], "#5c3a22", 1.4);
      for (const q of [-29, 54, 58]) this.line(c, [[q, -3], [q, 3]], "#f0d9a0", 2);
      if (dead) {                                                        // on its side: one can look right through it
        this.at(c, L + 4, 0, -a, () => {
          c.translate(0, -13);
          this.shape(c, [[0, -17], [16, -16], [25, 0, 16, 16], [0, 17]], this.cel(0, -17, 0, 17, TIMBER, TIMBER2, 0.5), 4);
          this.line(c, [[9, -16.4], [17, 0, 9, 16.4]], "#f0d9a0", 2.6);
          c.beginPath(); c.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2); c.moveTo(8.6, 0); c.ellipse(0, 0, 8.6, 12.4, 0, 0, Math.PI * 2, true); this.shape(c, null, "#e0b478", 3.4);
          this.flat(c, [[-6, -8.6], [-1, -13, 4, -11], [10, -4, 8.6, 2], [5, -8, -6, -8.6]], "#5c3a22");
        });
        return;
      }
      this.at(c, L + 6, 0, 0, () => {
        c.scale(1, roll); c.rotate(0.72);
        const cup = [[-20, -17], [-17, 13], [0, 20, 17, 13], [20, -17]];
        this.shape(c, cup, this.cel(-19, 0, 19, 0, TIMBER2, TIMBER, 0.36), 4.4);
        for (const q of [-10, -2, 8]) this.line(c, [[q, -13], [q * 0.86, 15]], "#6b4528", 1.8);
        for (const q of [-8, 8]) { this.line(c, [[-18.6, q], [0, q + 6, 18.6, q]], "#6b4528", 5.4); this.line(c, [[-18.6, q], [0, q + 6, 18.6, q]], "#f0d9a0", 2.8); }
        oval(this, c, 0, -17, 20, 6, 0, "#e0b478", 4); oval(this, c, 0, -16.6, 16, 4, 0, o.tip > 0.5 ? "#3f2a1c" : SEA);
        if (o.full > 0.05) {                                              // a whole wave fits in, apparently
          const h = o.full;
          this.shape(c, [[-17, -17], [-22, -34 * h - 6, -4, -36 * h - 8], [16, -40 * h - 6, 25, -20 * h - 10], [16, -26 * h - 6, 15, -17], [0, -12, -17, -17]], this.cel(-18, 0, 18, 0, SEA2, SEA, 0.4), 4);
          this.line(c, [[-9, -20], [-10, -30 * h, 4, -30 * h - 6]], MINT, 2.4);
          foam(this, c, [[-4, -36 * h - 7, 5], [4, -37 * h - 8, 6.4], [13, -34 * h - 8, 7], [20, -27 * h - 8, 6], [25, -18 * h - 9, 4.4]]);
        } else if (!(o.tip > 0.5)) this.line(c, [[-10, -17.6], [0, -19.4, 9, -17.8]], FOAM, 1.8);
      });
    });
  },
  draw(c, S) {
    const r = { ...S.r }, { P, B } = S, t = this.t, dead = this.state === "defeat", gone = dead ? span(t, 0.12, 0.56) : 0, hurt = this.state === "hit" || dead, win = this.state === "win", hits = this.state === "attack";
    if (dead) { world(this, c, r, () => { if (gone < 0.8) { c.save(); c.scale(1 + gone * 0.5, 1 - gone * 0.86); this.foe.ghost.call(this, c, S, { ...POSES.funayurei.hit, tilt: 0, lift: 0, px: 0, dash: 0 }, "hurt", true); c.restore(); } this.foe.remains.call(this, c, gone); }); return; }
    this.foe.ghost.call(this, c, S, r, hurt ? "hurt" : win ? "win" : hits && t > 0.03 && t < 0.62 ? "go" : "", false);
    if (win && this.mode === "ink") {                                     // empties it slowly, for the pleasure of it
      const x = r.wx + Math.cos(r.wa) * 109 - Math.sin(r.wa) * 13, y = r.wy + Math.sin(r.wa) * 109 + Math.cos(r.wa) * 13 + 1, s = wave(this, 9) * 1.4;
      this.flat(c, [[x - 11, y - 3], [x, y - 9, x + 11, y + 2], [x + 15 + s, y * 0.5, x + 10, 0], [x - 8, 0], [x - 5 - s, y * 0.5, x - 11, y - 3]], INK); this.flat(c, [[x - 8, y - 2], [x, y - 6, x + 8.4, y + 2], [x + 12 + s, y * 0.5, x + 7, 0], [x - 5, 0], [x - 2 - s, y * 0.5, x - 8, y - 2]], SEA);
      this.line(c, [[x, y + 6], [x + 5 + s, y * 0.5, x + 2, -6]], MINT, 2.8); foam(this, c, [[x - 15, 1, 5 + s], [x - 6, -2, 8], [x + 5, -3, 8.6], [x + 15, 0, 6.6 - s]]);
    }
    if (hits && t > 0.17 && t < 0.68) {                                   // the wave follows the ladle over and comes down on the samurai
      const a = span(t, 0.165, 0.235), fall = span(t, 0.27, 0.46), go = since(this, r);
      c.save(); c.translate(go, -r.lift);
      if (fall < 1) {
        const k = 1 - fall * fall, y = (v) => v * k, e = easeOut(a), X = (v) => lerp(lerp(60, v, e), 188, fall * 0.55);
        this.shape(c, [[X(48), y(-150)], [X(78), y(-204), X(136), y(-198)], [X(212), y(-184), X(216), y(-70)], [X(206), y(-98), X(196), y(-106)], [X(196), y(-88), X(186), y(-78)], [X(184), y(-106), X(168), y(-122)], [X(162), y(-106), X(152), y(-102)], [X(150), y(-140), X(112), y(-152)], [X(78), y(-160), X(48), y(-150)]], this.cel(60, -190, 190, -110, SEA2, SEA, 0.4), 4.6);
        this.flat(c, [[X(84), y(-168)], [X(110), y(-194), X(146), y(-186)], [X(198), y(-172), X(206), y(-106)], [X(184), y(-158), X(140), y(-168)], [X(110), y(-176), X(84), y(-168)]], MINT);
        foam(this, c, [[84, -180, 4], [93, -186, 6], [104, -190, 7.6], [117, -193, 9.4], [131, -194, 10.6], [146, -192, 11.6], [161, -187, 12.4], [175, -178, 12.6], [188, -166, 12.6], [199, -151, 12], [207, -135, 11.4], [212, -118, 10.4], [215, -102, 9], [216, -88, 7.6], [215, -76, 6]].map(([x, v, s]) => [X(x), y(v + 4), s * (0.4 + 0.6 * e)]));
      }
      const s = Math.sin(span(t, 0.3, 0.68) * Math.PI); if (s > 0.04) foam(this, c, [[126, 0, 6], [136, -3, 9], [148, -6, 11], [162, -8, 13], [177, -8, 13], [191, -5, 11], [203, -2, 8], [212, 0, 5]].map(([x, v, b]) => [x, v * s, b * s]));
      if (this.mode === "ink" && !calm()) for (let i = 0; i < 14; i++) {
        const e = span(t, 0.21 + (i % 4) * 0.025, 0.62), an = -3 + i * 0.22, v = 46 + (i * 19) % 40, x = 172 + Math.cos(an) * v * e, yy = -96 + Math.sin(an) * v * e + e * e * 130;
        if (e > 0.14 && e < 1 && yy < 0) drop(this, c, x, yy, Math.cos(an) * 4, Math.sin(an) * 4 + e * 9, 3.6 - e * 1.4, i % 3 ? MINT : FOAM);
      }
      c.restore();
    }
  },
  /* the whole apparition; sinking = it melts away, the ladle is drawn by dropWeapon */
  ghost(c, S, r, mood, sinking) {
    const { P, B } = S, spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x], G = { r, B: { ...B, spine: B.spine - 4 }, spine };
    const { hx, hy, fx, bx } = r, s1 = wave(this, 2.1) * 2.4, s2 = wave(this, 2.1, 1.4) * 2.4, busy = this.state === "attack" ? Math.sin(span(this.t, 0, this.dur) * Math.PI) : 0, back = bx - 34 - busy * 8;
    // the wake: boat timber first, then the curl of water it stands in
    plank(this, c, bx + 8, -6, -2.16 + s1 * 0.008, 74, 7); plank(this, c, bx - 6, -4, -2.72 - s2 * 0.008, 58, 6);
    const w = [[hx + 15, hy], [hx + 20, hy * 0.42, fx + 2, -13], [fx + 14, -8, fx + 18, 3], [-6, 8, bx - 14, 3], [back - 6, 2, back - 5, -28 + s1], [back - 4, -62 + s1, back + 27, -61 + s1], [back + 46, -58 + s1, back + 43, -38 + s1], [back + 37, -49 + s1, back + 27, -47 + s1], [back + 12, -44, back + 18, -26], [bx - 4, -12, bx + 14, -26], [hx - 20, hy * 0.62, hx - 14, hy]];
    this.shape(c, w, this.cel(-70, 0, 40, 0, SEA2, SEA, 0.5), 4.8);
    this.flat(c, [[hx + 12, hy], [hx + 15, hy * 0.42, fx - 4, -10], [fx + 4, -6, fx + 10, 0], [fx - 16, -2, hx + 6, hy * 0.36], [hx + 2, hy * 0.7, hx + 4, hy]], MINT);
    this.line(c, [[hx - 3, hy + 16], [hx - 4, hy * 0.36, bx + 28, -8], [bx + 2, 0, back + 14, -9]], MINT, 2.8); this.line(c, [[hx - 9, hy + 20], [hx - 12, hy * 0.44, bx + 16, -17]], "#5fd3ba", 2.2);
    this.line(c, [[back + 4, -20], [back - 1, -50 + s1, back + 24, -54 + s1]], MINT, 2.8);
    foam(this, c, [[back + 8, -57 + s1, 4.6], [back + 16, -61 + s1, 6.4], [back + 25, -62 + s1, 7.6], [back + 35, -59 + s1, 7.8], [back + 42, -52 + s1, 7], [back + 44, -43 + s1, 5.4], [back + 42, -35 + s1, 3.6]]);
    // the net it never got out of, cork floats and all
    if (this.mode === "ink") {
      const top = [bx + 22, -27], q = (u, v) => [lerp(top[0], fx - 2, u) + (v - 0.5) * 6, lerp(-29, -20, u) - Math.sin(u * Math.PI) * -6 + v * 21];
      for (let i = 0; i <= 5; i++) { this.line(c, [q(i / 5, 0), q(Math.min(1, i / 5 + 0.2), 0.5), q(i / 5, 1)], "#f0d9a0", 1.5); this.line(c, [q(i / 5, 0), q(Math.max(0, i / 5 - 0.2), 0.5), q(i / 5, 1)], "#f0d9a0", 1.5); }
      this.line(c, [q(0, 0), q(0.5, 0), q(1, 0)], "#f0d9a0", 2.4);
    }
    for (const u of [0.05, 0.36, 0.68, 0.97]) this.ball(c, lerp(bx + 19, fx - 4, u), lerp(-29, -20, u) + Math.sin(u * Math.PI) * 6, 3.8, "#e2683c", 2.8);
    foam(this, c, [[fx + 20, 1, 5], [fx + 13, -2, 8 + s1 * 0.4], [fx + 2, -2, 9], [fx - 9, 0, 7.4 + s2 * 0.4], [fx - 18, 2, 5]]); foam(this, c, [[bx + 21, 2, 5], [bx + 13, 0, 7 + s2 * 0.4], [bx + 2, -1, 8.4], [bx - 9, -1, 7.6 + s1 * 0.4], [bx - 18, 1, 5.6]]);
    // arms: both hands on the pole
    const u = [Math.cos(r.wa), Math.sin(r.wa)], shN = spine(8, B.spine - 11), d = Math.hypot(r.wx - shN[0], r.wy - shN[1]), m = Math.min(1, 59 / d), hN = [lerp(shN[0], r.wx, m), lerp(shN[1], r.wy, m)], shF = spine(-8, B.spine - 11), reachF = (v) => Math.hypot(hN[0] + u[0] * v - shF[0], hN[1] + u[1] * v - shF[1]) < 59, hold = [23, 18, 13, -14, -20].find(reachF) || -14, hF = [hN[0] + u[0] * hold, hN[1] + u[1] * hold];
    const sleeve = (A, col, shade, l) => {                                // wide, wet and in rags
      const e = A.el, h = [lerp(A.el[0], A.h[0], 0.68), lerp(A.el[1], A.h[1], 0.68)], sw = s2 * 0.8 - busy * 12;
      this.shape(c, [[A.sh[0] - 8, A.sh[1] - 4], [A.sh[0], A.sh[1] - 9, A.sh[0] + 8, A.sh[1] - 4], [e[0], e[1] - 9], [h[0] + 1, h[1] - 7], [h[0] + 4, h[1] + 7], ...ragged(h[0] + 3 + sw, h[1] + l, e[0] - 9 + sw, e[1] + l * 0.72, 3, 6), [e[0] - 10, e[1] + 6], [A.sh[0] - 7, A.sh[1] + 9]], col, 4);
      this.flat(c, [[e[0] + 1, e[1] + 4], [h[0] + 1, h[1] + 4], [h[0] + 1 + sw * 0.8, h[1] + l - 5], [e[0] - 6 + sw * 0.8, e[1] + l * 0.6]], shade);
    };
    const hand = (h, col) => { this.ball(c, h[0], h[1], 6, col, 3.6); for (const k of [-2.4, 0.6, 3.4]) this.line(c, [[h[0] + u[0] * k - u[1] * 1, h[1] + u[1] * k + u[0] * 1], [h[0] + u[0] * k - u[1] * 5, h[1] + u[1] * k + u[0] * 5]], INK, 1.4); };
    const far = this.arm(c, G, -8, hF, 7, 4.6, CLOTH2, FLESH2);
    sleeve(far, CLOTH2, "#7fa6a2", 20);
    if (!sinking) this.ribbon(c, S, 0, 25, 3, HAIR, "#0a141c", false);
    // the shroud: crossed the wrong way, as for the dead; its hem is rags
    this.at(c, hx, hy, r.torso, () => {
      this.shape(c, [[-13, -6], [-17, -26, -16, -42], [0, -50, 14, -42], [19, -26, 14, -6], [20, 8, 23, 17], ...ragged(23, 18, -23, 18, 5, 9), [-23, 17], [-18, 6, -13, -6]], this.cel(-18, 0, 20, 0, CLOTH2, CLOTH, 0.38), 4.4);
      this.line(c, [[11, 0], [15, 16]], CLOTH2, 2); this.line(c, [[1, 2], [2, 19]], CLOTH2, 2); this.line(c, [[-8, 2], [-12, 18]], "#7fa6a2", 2);
      this.flat(c, [[3, -47], [14, -42], [9, -26]], FLESH2); this.line(c, [[8, -40], [12, -39]], "#5a9c90", 1.6); this.line(c, [[8, -35], [11, -34]], "#5a9c90", 1.6);
      this.line(c, [[14, -42], [10, -26], [-4, -12]], INK, 5.6); this.line(c, [[14, -42], [10, -26], [-4, -12]], "#ffffff", 3); this.line(c, [[2, -47], [9, -26]], "#ffffff", 3);
      this.shape(c, [[-13.6, -14], [0, -10, 15, -14], [15, -4], [0, 0, -13.6, -4]], SEA2, 3.4); this.line(c, [[-12, -8.4], [0, -4.6, 14, -8.4]], SEA, 2);
      this.shape(c, [[-9, -13], [-16, 6, -13, 14], [-8, 11], [-5, 14], [-5, 0, -4, -11]], SEA2, 3);
    });
    // head
    const hd = [spine(3, B.spine + B.neck)[0] + Math.sin(r.head) * 8, spine(3, B.spine + B.neck)[1]];
    this.limb(c, spine(2, B.spine - 4), [hd[0] - 1, hd[1] + 8], 5.6, 5, FLESH2, 1);
    this.at(c, hd[0], hd[1], r.torso * 0.4 + r.head, () => {
      c.scale(1.2, 1.2);
      const wet = this.cel(-8, -20, 8, 0, "#284a55", HAIR, 0.2);
      this.shape(c, [[4, -25], [-21, -27, -18, -2], [-20, 14, -15, 26], [-10, 20], [-5, 27], [-2, 10]], wet, 3.6);
      drowned(this, c, mood);
      // hair plastered to the skull, one lock across the cheek, weed in it
      this.shape(c, [[-9, -15], [2, -34, 15, -19], [18, -12, 17, -2], [13, -11, 6, -12], [-3, -11, -4, -1], [-3, 10, -6, 22], [-9, 14], [-13, 24], [-17, 4, -8, -15]], wet, 3.4);
      this.line(c, [[-9, -8], [-12, 4, -11, 17]], "#3f747a", 1.8);
      strand(this, c, -12, -11, 34, -5 + s2 * 0.6);
      // the triangle that says: buried
      this.shape(c, [[-15.6, -8.4], [2, -15, 16.8, -9.6], [16.6, -7], [2, -12, -15.6, -5.2]], this.cel(-13, 0, 16, 0, CLOTH2, "#ffffff", 0.3), 2.8);
      this.shape(c, [[0, -11.6], [8.4, -23], [15.6, -9.4], [8, -12, 0, -11.6]], this.cel(0, 0, 15, 0, CLOTH2, "#ffffff", 0.4), 3);
      // wet strands under the band
      this.flat(c, [[-5, -10], [2, -12, 5, -11.4], [-2, -9, -3.4, -2], [-4, 0, -5, 8]], HAIR); this.flat(c, [[7, -11.4], [11, -11.2], [8.8, -5]], HAIR);
      this.shape(c, [[12.4, -10.8], [17.6, -8], [20.6, 4, 17.6, 17], [16, 24], [15.6, 12], [17, 0, 12.4, -10.8]], HAIR, 2.6);
    });
    const near = () => { const A = this.arm(c, G, 8, hN, 7.6, 5, CLOTH, FLESH); sleeve(A, CLOTH, CLOTH2, 25); hand(hN, FLESH); };
    if (!sinking) { this.foe.weapon.call(this, c, hN[0], hN[1], r.wa, { roll: num(r.roll, 1), tip: num(r.tip, 0), full: this.state === "attack" ? span(this.t, 0.06, 0.13) * (1 - span(this.t, 0.2, 0.225)) : 0 }); }
    hand(hF, FLESH2); near();
    // drips from sleeve and tub
    if (this.mode === "ink" && !calm() && (mood === "" || mood === "win") && !sinking) for (const [i, x, y] of [[0, hN[0] - 6, hN[1] + 24], [1, hN[0] + u[0] * 98 + 12, hN[1] + u[1] * 98 + 14]]) { if (i && mood) continue; const e = (this.clock * 0.9 + i * 0.5) % 1; c.globalAlpha = this.alpha * Math.min(1, (1 - e) * 4); drop(this, c, x, lerp(y, -4, e * e), 0, 5, 3, "#8ff0d6"); c.globalAlpha = this.alpha; }
  },
  /* a puddle, an empty shroud, a face going to sleep in it */
  remains(c, e) {
    if (e < 0.25) return;
    const k = easeOut(span(e, 0.25, 1)), x0 = -52;
    oval(this, c, x0, 3, 92 * k, 10 * k, 0, SEA2, 4); oval(this, c, x0 + 2, 2, 85 * k, 7 * k, 0, SEA);
    this.line(c, [[x0 - 60 * k, 1], [x0 - 30, -4 * k, x0 + 4, 0]], MINT, 2.2); this.line(c, [[x0 + 30 * k, 4], [x0 + 50 * k, 1, x0 + 70 * k, 3]], MINT, 2.2);
    if (e < 0.72) return;
    const up = span(e, 0.72, 1);
    c.save(); c.translate(0, (1 - up) * 3); c.scale(1, 0.4 + up * 0.6);
    this.shape(c, [[-112, 2], [-122, -10, -106, -16], [-96, -26, -80, -20], [-66, -14, -58, 0], [-84, 6, -112, 2]], HAIR, 4);                     // hair fans out on the water
    this.shape(c, [[-48, -8], [-40, -21, -24, -20], ...ragged(-14, -21, -10, -8, 2, 3), [-20, -4, -48, -8]], CLOTH2, 3.8);
    this.shape(c, [[-60, 0], [-62, -10, -52, -13], [-40, -9, -28, -11], [-12, -14, -2, -7], [12, -10, 32, -2], ...ragged(34, 1, 10, 5, 3, 4), [-20, 7, -60, 0]], this.cel(0, -13, 0, 5, CLOTH, CLOTH2, 0.56), 4.4);
    oval(this, c, -55, -7.4, 4.6, 6.4, -0.25, "#3c5f62", 3); for (const [k, w] of [[INK, 5], ["#ffffff", 2.6]]) this.line(c, [[-52, -12], [-42, -9, -34, -3]], k, w);                                      // nobody in the collar
    this.shape(c, [[-46, -8], [-34, -9, -26, 2], ...ragged(-24, 6, -48, 8, 3, 4), [-52, 0, -46, -8]], this.cel(0, -9, 0, 8, "#ffffff", CLOTH2, 0.62), 3.8);
    this.line(c, [[-2, -5], [6, -2, 8, 3]], "#7fa6a2", 2); this.line(c, [[12, -5], [20, -3, 22, 1]], "#7fa6a2", 2); this.shape(c, [[-20, -11.6], [-12, -11.6], [-8, 3], [-17, 4]], SEA2, 3.2);
    this.at(c, -88, -12, -1.2, () => { c.scale(1.1, 1.1); drowned(this, c, "dead"); this.shape(c, [[-9, -13], [2, -24, 14, -14], [16, -9, 15.4, -5], [6, -15, -4, -11], [-9, -4, -10, 6], [-14, -4, -9, -13]], HAIR, 3.2); this.shape(c, [[0, -13], [9, -28], [15, -11], [7, -15, 0, -13]], "#ffffff", 3.2); });
    this.flat(c, [[-120, 2], [-100, -5, -84, -1], [-74, -4, -60, 4], [-90, 12, -120, 2]], SEA); this.line(c, [[-112, 0], [-98, -4, -84, 0], [-76, -2, -68, 2]], MINT, 2.4);          // the water closes over it
    c.restore();
    plank(this, c, -4, 5, -0.03, 44 * up + 8, 4.4);
    foam(this, c, [[-142, 2, 4], [-134, 1, 6.4], [-124, 3, 5.4]].map(([x, y, s]) => [x, y, s * up])); foam(this, c, [[24, 6, 4], [32, 4, 6], [40, 5, 4]].map(([x, y, s]) => [x, y, s * up]));
  },
});
}
