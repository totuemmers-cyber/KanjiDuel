/* ============================================================
   Kanji Duel — more N3 enemies: Kamakiri the mantis, Biwa-bokuboku the lute monk
   Some poses carry extra numbers of their own (oa, wing, ab, tx, ty).
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on its back
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const oval = (c, x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); };
/* the ground's own frame, whatever way the body is turned */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
/* ribbon that comes to rest on the ground instead of sinking into it */
const trail = (f, c, S, i, ...brush) => {
  const pts = f.cloth[i];
  f.cloth[i] = pts.map((p) => (p.y > -10 ? { x: p.x, y: -10 + (p.y + 10) * 0.12 } : p)); f.ribbon(c, S, i, ...brush); f.cloth[i] = pts;
};
/* limb with a shadow colour of its own */
const tube = (f, c, a, b, w0, w1, col, dark, bulge = 1.12) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.6));
  });
};
/* wide sleeve over a finished arm: it hangs from the forearm, whichever way that points */
const sleeve = (f, c, S, arm, o) => {
  const { sh, el, h } = arm, r = S.r, g = [Math.sin(r.tilt), Math.cos(r.tilt)], fall = o.fall * (1 - lying(r) * 0.6), w = clamp(-(((f.cloth[0] || [])[3] || {}).vx || 0) * 0.02, -12, 12);
  const on = (p, a, b) => [p[0] + g[0] * a + g[1] * b, p[1] + g[1] * a - g[0] * b], cuff = between(el, h, 0.84);
  const a = on(cuff, fall, -4 - w), b = on(el, fall * 0.92, -9 - w * 1.2), m = on(cuff, fall * 0.5, 3 - w * 0.3), n = on(el, fall * 0.4, -12 - w * 0.5), low = [...on(between(a, b, 0.5), 5, 0), ...b];
  f.shape(c, [sh, cuff, [...m, ...a], low, [...n, ...sh]], o.col);
  f.line(c, [cuff, [...m, ...a], low], o.trim, 2.6);
  tube(f, c, el, cuff, 8.4, 7.4, o.col, o.col);
  f.flat(c, [on(cuff, 1, 6), on(el, 1, 0), on(n, 0, 3), on(m, 0, -2)], o.col);      // forearm and hanging sleeve are one cloth
  tube(f, c, sh, el, 9.5, 8.8, o.col, o.shade);
};

/* ===== Kamakiri: a mantis who teaches fencing, two scythes folded as if in prayer ===== */
defineFoe({
  id: "kamakiri", level: "n3", temper: "quick", name: "蟷螂", sub: "KAMAKIRI · THE MANTIS DUELIST", call: "HIM", size: 1.06,
  intro: "He has not moved since moonrise and calls that the first lesson. The second is stroke order: his strokes come two at a time.",
  colors: { foe: "#35d06f", deep: "#0f6b3c", glow: "#c9ffd9", slab: "#0d5a35", under: "#0c1a16", name: "#fff3dc" },
  palette: { robe: "#2fb765", trim: "#f0c65a", skin: "#7be08a", helm: "#14603c", crest: "#ffd75e", cloth: "#f0779c" },
  crest: [
    { fill: "none", stroke: "#1a1220", "stroke-width": "6", d: "M42 24Q34-8 2-16M58 24Q66-8 98-16" },
    { fill: "none", stroke: "#8df0a0", "stroke-width": "3", d: "M42 24Q34-8 2-16M58 24Q66-8 98-16" },
    { fill: "#35c46c", stroke: "#1a1220", "stroke-width": "3", d: "M14 30Q30 14 50 18 70 14 86 30L62 80Q50 92 38 80Z" },
    { fill: "#14703f", d: "M50 18Q70 14 86 30L62 80Q56 87 50 87Z", opacity: ".7" },
    { fill: "#ffd75e", stroke: "#1a1220", "stroke-width": "3", d: "M22 16Q-6 8-6 30-4 54 24 54 38 44 34 30 30 20 22 16ZM78 16Q106 8 106 30 104 54 76 54 62 44 66 30 70 20 78 16Z" },
    { fill: "#1a1220", d: "M17 34A5 7 0 1 0 27 36 5 7 0 1 0 17 34ZM73 36A5 7 0 1 0 83 34 5 7 0 1 0 73 36Z" },
    { fill: "#14603c", stroke: "#1a1220", "stroke-width": "2", d: "M-8 14Q16 4 40 34L34 38Q18 22-6 26ZM108 14Q84 4 60 34L66 38Q82 22 106 26Z" },
    { fill: "#f0779c", d: "M50 24 55 32 50 40 45 32Z" },
    { fill: "#fffaf0", stroke: "#1a1220", "stroke-width": "2", d: "M50 70Q36 62 26 76 20 88 10 88 24 98 34 88 42 78 50 80 58 78 66 88 76 98 90 88 80 88 74 76 64 62 50 70Z" },
  ],
  build: { leg: [50, 84], arm: [26, 35], spine: 62, neck: 13, chains: [[0.14, -10, 6, 9.5, 1.05]], gap: 142, size: 1, hop: 12 },
  poses: {
    idle:   more(pose(-10, -60, 0.12, 0, 50, -112, 1.62, 42, 0, -56, 0, 62, -122), { oa: 1.5, wing: 0.13, ab: 2.78 }),
    coil:   more(pose(-20, -52, -0.16, 0.22, 24, -112, 1.9, 40, 0, -58, 0, 36, -120), { oa: 1.8, wing: 0.08, ab: 2.95 }),
    dash:   more(pose(6, -62, 0.6, -0.3, 60, -138, 0.2, 48, -8, -50, -10, 74, -146), { oa: 0.1, wing: 0.7, ab: 2.9 }),
    strike: more(pose(14, -52, 0.62, -0.32, 104, -100, 0.42, 58, 0, -50, 0, 108, -122), { oa: 0.3, wing: 1, ab: 2.95 }),
    follow: more(pose(12, -48, 0.7, -0.34, 90, -84, 0.95, 58, 0, -52, 0, 96, -100), { oa: 0.8, wing: 0.9, ab: 2.95 }),
    hit:    more(pose(-18, -58, -0.42, -0.3, 34, -132, 0.1, 40, -6, -54, 0, 14, -160), { oa: -0.5, wing: 0.45, ab: 2.6 }),
    win:    more(pose(-8, -66, -0.02, -0.08, 40, -112, -1.7, 38, 0, -50, 0, 50, -134), { oa: 1.7, wing: 0.95, ab: 2.8 }),
    fall:   more(pose(-6, -62, 0, -0.1, 40, -112, 1.05, 12, -4, 0, 0, 46, -128), { oa: 0.85, wing: 0.12, ab: 1.5 }),
  },
  draw(c, S) {
    const { r, P, B } = S, lie = lying(r), now = calm() ? 0 : this.clock, green = P.robe, dark = hexTint(green, -0.4), bone = "#f6f2d2", rose = P.cloth, out = this.state === "defeat" && this.t > 0.4;
    const spread = clamp((r.wing || 0) + (r.wing > 0.4 && !calm() ? Math.sin(now * 9) * 0.02 : 0), 0, 1.05), ab = r.ab || 2.78;
    // while he topples the abdomen swings round under him: foreshortened, so that it stays above the ground
    const sink = Math.sin(ab + r.tilt) * 88, room = -6 - (r.lift + r.hx * Math.sin(r.tilt) + r.hy * Math.cos(r.tilt)), short = r.tilt < -0.02 && sink > room ? clamp(room / sink, 0.35, 1) : 1;
    // one of the four walking legs; dead legs curl up over the belly
    const leg = (rx, fx, fy, col, deadKnee, deadFoot, l1 = B.leg[0], l2 = B.leg[1]) => {
      const a = [r.hx + rx, r.hy + 2], k0 = joint(a[0], a[1], fx, fy - 2, l1, l2, fx > a[0] ? -1 : 1), kn = between(k0, deadKnee, lie), f = between([fx, fy - 2], deadFoot, lie), way = fx > a[0] ? 1 : -1;
      this.shape(c, [[f[0] - 2, f[1] - 3], [f[0] + way * 10, f[1] - 0.6], [f[0] + way * 10, f[1] + 2], [f[0] - 2 * way, f[1] + 2]], col, 3);
      this.limb(c, kn, f, 3.6, 1.8, col, 1.05); this.limb(c, a, kn, 6.2, 3.8, col, 1.15); this.ball(c, kn[0], kn[1], 4, tint(col, 0.25), 3);
    };
    // folded scythe: thorned upper arm and a hooked blade that snaps out from the wrist
    const scythe = (sx, x, y, a, far) => {
      const col = far ? dark : green, pale = far ? "#b9c79c" : bone, sh = S.spine(sx, B.spine - 15), [l1, l2] = B.arm, d = Math.hypot(x - sh[0], y - sh[1]), k = Math.min(1, (l1 + l2 - 0.5) / d);
      const h = [sh[0] + (x - sh[0]) * k, sh[1] + (y - sh[1]) * k], el = joint(sh[0], sh[1], h[0], h[1], l1, l2, 1);
      this.at(c, h[0], h[1], a, () => {
        for (const [px, py] of [[13, 1], [22, 1], [31, 3]]) this.shape(c, [[px - 3, py - 3], [px + 4, py - 3], [px + 2, py + 8]], pale, 2.6);
        this.shape(c, [[-5, -5], [22, -15, 44, -4], [56, 3, 57, 17], [46, 6, 32, 4], [16, 1, -3, 6]], this.cel(0, -10, 0, 9, far ? hexTint(P.skin, -0.36) : P.skin, col, 0.5));
        this.flat(c, [[8, 2], [26, -1, 41, 2], [51, 6, 56, 15], [46, 6, 32, 3.4], [18, 1, 8, 3.4]], pale);
      });
      this.at(c, el[0], el[1], Math.atan2(h[1] - el[1], h[0] - el[0]), () => { for (const px of [9, 17, 25]) this.shape(c, [[px - 4, 4], [px + 4, 4], [px + 2, 14]], pale, 2.6); });
      this.limb(c, el, h, 8.6, 5.4, col, 1.25); this.limb(c, sh, el, 5.4, 5.8, far ? dark : hexTint(green, -0.12));
      this.ball(c, h[0], h[1], 4.6, far ? hexTint(P.trim, -0.35) : P.trim, 3);
    };
    // wings: green covers above, rose fans under them
    const wing = (far) => this.at(c, ...S.spine(-4, 10), 0, () => {
      const open = spread * (1 - lie), a = lerp(ab + 0.06 - lie * 0.16, far ? 4.75 : 4.2, open), low = lerp(ab, far ? 3.6 : 3.02, open), n = 5, R = (far ? 86 : 90) * short * short;
      if (open * short > 0.05) {
        const at = (e, q) => [Math.cos(lerp(low, a, e)) * q, Math.sin(lerp(low, a, e)) * q], rim = [[0, 0], at(0, R * 0.8)];
        for (let i = 0; i < n; i++) rim.push([...at((i + 0.5) / n, R * 1.12), ...at((i + 1) / n, R * lerp(0.82, 0.94, (i + 1) / n))]);
        this.shape(c, rim, far ? hexTint(rose, -0.36) : rose);
        const inner = [[0, 0], at(0, R * 0.52)]; for (let i = 0; i < n; i++) inner.push([...at((i + 0.5) / n, R * 0.72), ...at((i + 1) / n, R * 0.56)]);
        this.flat(c, inner, far ? hexTint(rose, -0.52) : "#c23f74");
        for (let i = 1; i < n; i++) this.line(c, [at(i / n, 12), at(i / n, R * 0.86)], far ? "#5e2348" : "#7c1f50", 1.7);
        const eye = at(0.5, R * 0.74); if (open > 0.5) { dot(this, c, eye[0], eye[1], 8.5, INK); dot(this, c, eye[0], eye[1], 6, P.trim); dot(this, c, eye[0], eye[1], 3, INK); }
      }
      c.rotate(a); c.scale(short, 1 - lie * 0.4);
      this.shape(c, [[-4, -5], [20, -8, 48, -5], [80, -2, 90, 5], [74, 17, 44, 17], [10, 17, -4, 6]], this.cel(0, -6, 0, 17, far ? hexTint(green, -0.55) : dark, far ? dark : green, 0.42));
      const vein = tint(green, far ? -0.65 : -0.55);
      this.line(c, [[2, 3], [40, 3, 80, 5]], vein, 1.8); for (const x of [18, 34, 50]) this.line(c, [[x, 4], [x + 8, 10, x + 17, 12]], vein, 1.5);
    });
    wing(true);
    leg(6, r.fx - 14, r.fy, dark, [34, -72], [22, -40], 44, 66); leg(-6, r.bx + 24, r.by, dark, [36, -42], [20, -26], 44, 66);
    scythe(-5, r.ox, r.oy, r.oa || 0, true);
    // abdomen
    this.at(c, r.hx, r.hy, ab, () => {
      c.scale(short, 1);
      this.shape(c, [[-4, -9], [14, -20, 42, -15], [70, -9, 80, 4], [60, 12, 40, 12], [10, 12, -4, 8]], this.cel(0, -18, 0, 12, "#c9ea9a", "#6fb45c", 0.42));
      for (const x of [16, 30, 44, 57]) this.line(c, [[x, -15 + x * 0.06], [x + 5, -4, x + 2, 8]], "#2f6b3c", 1.8);
    });
    wing(false);
    leg(-4, r.bx, r.by, green, [44, -30], [26, -18]); leg(7, r.fx, r.fy, green, [44, -58], [28, -32]);
    trail(this, c, S, 0, 9, 13, "#6a48b4", "#3a2470", true);
    // long thorax, sash and straw cord
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-8, 6], [-13, -8, -7, -22], [-8, -36, -10, -48], [-10, -60, -3, -65], [4, -66], [11, -58, 9, -47], [6, -34, 8, -22], [13, -8, 9, 6], [0, 11, -8, 6]], this.cel(-10, 0, 10, 0, dark, green, 0.42));
      this.flat(c, [[4, -62], [9.4, -56, 7.4, -46], [4.6, -34, 6, -22], [2, -22], [1, -40, 4, -62]], P.skin);
      this.shape(c, [[-11, -14], [0, -10, 12, -14], [13, -3], [0, 2, -12, -3]], this.cel(-11, 0, 12, 0, "#3a2470", "#6a48b4", 0.42), 3.4);
      this.line(c, [[-11, -8.6], [0, -4, 12, -8.6]], P.trim, 2);
      this.shape(c, [[-12, -14], [-4, -13], [-4, -3], [-12, -4]], "#6a48b4", 3);
    });
    // straw cord under the chin
    this.at(c, S.neck[0], S.neck[1], r.torso, () => {
      this.shape(c, [[-11, -1], [0, 5, 11, -2], [12, 5], [0, 12, -12, 5]], this.cel(0, -1, 0, 10, "#f2dc9a", "#b58a42", 0.55), 3.2);
      for (const x of [-7, -2, 3, 8]) this.line(c, [[x - 1, 2 + (x > 6 || x < -6 ? -1 : 1)], [x + 2, 8]], "#7a5522", 1.6);
    });
    // head
    this.at(c, S.head[0] + 1 + lie * 9, S.head[1] - 1, r.torso * 0.3 + r.head, () => {
      const tw = (k) => Math.sin(now * 2.1 + k) * 2 + Math.max(0, Math.sin(now * 1.3 + k * 2) - 0.8) * Math.sin(now * 30) * 14, fall = lie;
      const feeler = (x, x1, y1, x2, y2) => this.shape(c, [[x - 1.6, -14], [x1 - 1, y1, x2, y2], [x1 + 2, y1 + 2, x + 1.8, -14]], P.skin, 3);
      feeler(-3, lerp(-10, -6, fall), -54, lerp(-40 + tw(0), -32, fall), lerp(-56 - tw(0), -40, fall)); feeler(9, 18, -56, lerp(50 + tw(1.4), 30, fall), lerp(-54 + tw(1.4), -50, fall));
      this.shape(c, [[-20, -13], [2, -21, 25, -14], [22, 2, 12, 17], [6, 22, 0, 17], [-12, 4, -20, -13]], this.cel(-20, 0, 25, 0, dark, green, 0.38));
      this.flat(c, [[5, -8], [9, 6, 7, 16], [2, 15], [2, 4, 5, -8]], P.skin);
      for (const [x, y] of [[4, -14], [0, -10], [8, -10]]) dot(this, c, x, y, 1.7, rose);
      const eye = (x, y, a, rx, ry, px, py) => {
        oval(c, x, y, rx, ry, a); this.shape(c, null, this.cel(-24, -20, 30, 6, "#d99a2c", P.crest, 0.2));
        if (this.mode !== "ink") return;
        for (const [u, v] of [[-4, -4], [3, -5], [-5, 3], [4, 3], [-1, 7]]) dot(this, c, x + u, y + v, 1.2, "#b97a1c");
        if (out) { this.line(c, [[x - 5, y - 5], [x + 5, y + 5]], INK, 3); this.line(c, [[x + 5, y - 5], [x - 5, y + 5]], INK, 3); return; }
        dot(this, c, px, py, 3.4, INK); dot(this, c, px + 1, py - 1.2, 1.1, "#fff");
      };
      eye(-19, -9, 0.5, 11, 14.5, -15, -5); eye(24, -10, -0.5, 9.5, 14, 25, -5);
      if (!out) {                        // stern lids; now and then they close
        const shut = !calm() && this.state === "idle" && (now % 4.2) < 0.14 ? 9 : 0;
        this.shape(c, [[-32, -17], [-15, -39, -6, -10 + shut], [-7, -6 + shut], [-20, -14 + shut, -32, -13 + shut]], dark, 3); this.shape(c, [[35, -18], [20, -39, 13, -10 + shut], [14, -6 + shut], [25, -14 + shut, 35, -14 + shut]], green, 3);
      }
      // jaws and white palps: the moustache of a master
      const sw = Math.sin(now * 2.6) * 1.5;
      this.shape(c, [[1, 15], [6, 19, 12, 15], [10, 22], [6, 24], [2, 22]], dark, 3);
      this.shape(c, [[7, 14], [16, 9, 20, 20], [22, 30, 29 + sw, 33], [18, 37, 14, 25], [12, 18, 7, 18]], "#fffaf0", 3); this.shape(c, [[6, 14], [-5, 9, -9, 20], [-11, 30, -18 - sw, 33], [-7, 37, -3, 25], [-1, 18, 6, 18]], "#e4dcd4", 3);
    });
    // two crossing hooks of light
    if (this.state === "attack" && this.t > 0.19 && this.t < 0.38 && this.mode === "ink" && !calm()) {
      c.globalAlpha = this.alpha * clamp((0.38 - this.t) / 0.1, 0, 1);
      for (const [y, k, col] of [[-10, 1, "#c9ffd9"], [16, 0.86, "#ffffff"]]) this.flat(c, [[70, -168 + y], [178 * k, -160 + y, 158 * k, -46 + y], [152 * k, -138 + y, 70, -168 + y]], col);
      c.globalAlpha = this.alpha;
    }
    scythe(6, r.wx, r.wy, r.wa, false);
  },
});

/* ===== Biwa-bokuboku: a lute for a head, a plectrum for a sword ===== */
defineFoe({
  id: "biwa", level: "n3", temper: "steady", name: "琵琶", sub: "BIWA-BOKUBOKU · THE LUTE MONK", call: "HIM", size: 1.04,
  intro: "A lute left untuned for a century has taken holy orders. He cannot see your kanji, but a wrong reading hurts him like a flat string.",
  colors: { foe: "#d98a3d", deep: "#7c4415", glow: "#ffe3b0", slab: "#6b3a14", under: "#0f1226", name: "#fff3dc" },
  palette: { robe: "#33489a", trim: "#e9b04a", skin: "#e0a050", helm: "#7a3f1c", crest: "#f3c55a", cloth: "#a8562a" },
  crest: [
    { fill: "#5a2c14", stroke: "#1a1220", "stroke-width": "3", d: "M44 4H56L58-8 88-16 86-25 48-22 44-14Z" },
    { fill: "#f3c55a", stroke: "#1a1220", "stroke-width": "2", d: "M60-31H66V-8H60ZM73-32H79V-10H73Z" },
    { fill: "#e0a050", stroke: "#1a1220", "stroke-width": "3", d: "M44 0H56Q58 18 74 32 92 50 82 74 72 96 50 96 28 96 18 74 8 50 26 32 42 18 44 0Z" },
    { fill: "#8a4a1e", d: "M53 0H56Q58 18 74 32 92 50 82 74 72 96 50 96 74 80 72 58 70 40 58 26 53 16 53 0Z", opacity: ".75" },
    { fill: "#3a1c2c", d: "M22 36Q50 26 78 36L83 46Q50 36 17 46Z" },
    { fill: "#f3c55a", d: "M50 30A6 6 0 1 0 55 39 5 5 0 0 1 50 30Z" },
    { fill: "none", stroke: "#1a1220", "stroke-width": "4", d: "M23 55Q33 65 43 56M57 56Q67 65 77 55" },
    { fill: "#fffaf0", d: "M18 52Q30 42 45 50L44 54Q31 48 20 56ZM82 52Q70 42 55 50L56 54Q69 48 80 56Z" },
    { fill: "#3a1c2c", d: "M22 66Q24 78 34 80 28 74 28 65ZM78 66Q76 78 66 80 72 74 72 65Z" },
    { fill: "none", stroke: "#fff6da", "stroke-width": "1.8", d: "M46-10V80M50-10V80M54-10V80" },
    { fill: "#3a1c2c", d: "M36 77H64L67 85H33Z" },
  ],
  build: { leg: [28, 28], arm: [25, 26], spine: 42, neck: 14, chains: [[0.1, -12, 6, 8.5, 0.85]], gap: 128, size: 1, hop: 8, drop: [26, -8, -0.36] },
  poses: {
    idle:   more(pose(-10, -50, 0.34, -0.1, -20, -50, 2.5, 20, 0, -28, 0, 44, -64), { tx: 48, ty: 0 }),
    coil:   more(pose(-18, -44, 0.08, 0.12, -44, -106, -2.3, 20, 0, -36, 0, 34, -62), { tx: 44, ty: 0 }),
    dash:   more(pose(6, -50, 0.5, -0.2, 4, -130, -1.8, 40, -6, -40, -8, -30, -72), { tx: -80, ty: -34 }),
    strike: more(pose(12, -42, 0.56, -0.3, 78, -70, 0.2, 46, 0, -46, 0, -26, -66), { tx: -84, ty: -40 }),
    follow: more(pose(12, -40, 0.62, -0.32, 74, -50, 0.62, 46, 0, -48, 0, -26, -60), { tx: -84, ty: -30 }),
    hit:    more(pose(-18, -48, -0.3, -0.24, 16, -104, -1.2, 26, -4, -36, 0, 24, -88), { tx: 60, ty: -30 }),
    win:    more(pose(-8, -52, 0.16, -0.1, 38, -124, -2.45, 18, 0, -28, 0, 40, -60), { tx: 46, ty: 0 }),
    fall:   more(pose(6, -52, 0, 0, 34, -60, 0, 14, -4, 4, 0, 30, -76), { tx: 40, ty: 0 }),
  },
  draw(c, S) {
    const { r, P, B } = S, lie = lying(r), now = calm() ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0, robe = P.robe, dark = hexTint(robe, -0.42), wood = P.skin, shade = "#9a5824", lacquer = "#3a1c2c", cream = "#f3e6c8";
    const snapped = this.state === "defeat" && this.t > 0.16;
    trail(this, c, S, 0, 9, 12, P.cloth, hexTint(P.cloth, -0.4));
    // cane of the blind, in the far hand
    const cane = () => { this.shape(c, [[0, -2.2], [100, -2.8], [104, 0], [100, 2.8], [0, 2.2]], "#c2453a", 3.2); this.flat(c, [[0, -1], [14, -1], [14, 1.4], [0, 1.4]], "#f7f1e4"); for (const x of [36, 62, 88]) this.line(c, [[x, -2], [x, 2]], "#5e1620", 1.8); };
    const far = this.arm(c, S, -9, [r.ox, r.oy], 8, 5, dark, hexTint(wood, -0.3));
    if (this.holds()) { const tx = r.tx === r.tx && r.tx !== undefined ? r.tx : 48, ty = r.ty || 0; this.at(c, tx, ty, Math.atan2(far.h[1] - ty, far.h[0] - tx), cane); }
    else world(this, c, S, () => { const e = clamp(this.t / 0.6, 0, 1); this.at(c, lerp(48, 82, e), -3, lerp(-1.6, -Math.PI + 0.02, e * e), cane); });
    sleeve(this, c, S, far, { fall: 24, col: dark, shade: hexTint(robe, -0.6), trim: hexTint(P.trim, -0.35) });
    this.handOn(c, far.h, hexTint(wood, -0.3), 5);
    // sandals and the long robe
    for (const [x, y, k] of [[r.bx, r.by, 0], [r.fx, r.fy, 1]]) { this.shape(c, [[x - 8, y - 10], [x - 9, y - 1], [x + 14, y - 1], [x + 13, y - 6, x + 3, y - 11]], k ? wood : shade, 3.4); this.shape(c, [[x - 11, y - 3], [x + 16, y - 3], [x + 15, y + 1], [x - 11, y + 1]], "#d9bd7a", 2.8); this.line(c, [[x + 2, y - 9], [x + 9, y - 3]], "#8a5a2a", 2); }
    const F = Math.max(r.fx, r.bx) + 9, K = Math.min(r.fx, r.bx) - 12, hy = Math.min(-7, Math.min(r.fy, r.by) - 6), fold = tint(robe, -0.62);
    this.shape(c, [[r.hx + 14, r.hy - 8], [r.hx + 24, lerp(r.hy, hy, 0.5), F, hy], [(F + K) / 2, hy + 5, K, hy], [r.hx - 24, lerp(r.hy, hy, 0.45), r.hx - 16, r.hy - 8]], this.cel(-24, 0, 26, 0, dark, robe, 0.42));
    this.line(c, [[F - 1, hy - 5], [(F + K) / 2, hy, K + 2, hy - 5]], P.trim, 2.2);
    this.line(c, [[r.hx + 6, r.hy + 2], [r.hx + 8, lerp(r.hy, hy, 0.6), lerp(K, F, 0.72), hy - 3]], fold, 1.8); this.line(c, [[r.hx - 5, r.hy + 2], [r.hx - 8, lerp(r.hy, hy, 0.6), lerp(K, F, 0.3), hy - 3]], fold, 1.8);
    // bent back, stole of patches, prayer beads
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-16, 0], [-28, -22, -20, -38], [-8, -52, 10, -44], [20, -32, 15, 0], [0, 5, -16, 0]], this.cel(-22, 0, 18, 0, dark, robe, 0.42));
      this.flat(c, [[10, -44], [2, -26], [6, -10], [12, -26, 14, -38]], cream); this.line(c, [[10, -44], [2, -26], [5, -10]], INK, 2);
      this.shape(c, [[-20, -38], [-10, -46], [4, -26], [14, -10], [12, 2], [-4, -8], [-14, -24]], this.cel(-18, 0, 13, 0, hexTint(P.cloth, -0.36), P.cloth, 0.45), 3.4);
      this.line(c, [[-15, -33], [-6, -39]], P.trim, 2); this.line(c, [[-9, -22], [1, -30]], P.trim, 2); this.line(c, [[0, -10], [9, -18]], P.trim, 2); this.line(c, [[-14, -41], [0, -24], [12, -6]], P.trim, 1.6);
      this.shape(c, [[-17, -4], [16, -4], [16, 3], [-17, 3]], cream, 3.2);
    });
    // the lute
    this.at(c, S.head[0] + 2, S.head[1] - 4, r.torso * 0.22 + r.head, () => {
      c.scale(0.9, 0.9);
      const ring = atk > 0.19 && atk < 0.55 ? 2.4 : this.state === "win" ? 1.8 : now % 3.4 < 0.5 ? 1.3 * (1 - (now % 3.4) * 2) : 0;
      // bent pegbox with its four pegs
      const peg = (x, up) => this.at(c, x, -92, 0.12, () => { this.shape(c, [[-1.8, 0], [1.8, 0], [2.4, up * 10], [-2.4, up * 10]], lacquer, 3); this.shape(c, [[-4, up * 9], [4, up * 9], [3.4, up * 17], [-3.4, up * 17]], P.crest, 3); });
      peg(-15, -1); peg(-27, -1); peg(-9, 1); peg(-21, 1);
      this.shape(c, [[6, -84], [5, -97, -6, -99], [-36, -95], [-41, -88], [-34, -84], [-8, -86], [-6, -80]], this.cel(0, -98, 0, -82, "#8a4a2a", lacquer, 0.5));
      // round back, then the front
      this.shape(c, [[-6, -84], [-10, -52, -26, -34], [-44, -12, -34, 10], [-24, 27, -4, 27], [10, 20], [4, -60]], lacquer);
      this.shape(c, [[-5, -84], [5, -84], [6, -54, 20, -36], [38, -14, 30, 8], [22, 26, 2, 26], [-20, 25, -27, 6], [-34, -16, -17, -36], [-5, -52, -5, -84]], this.cel(-28, 0, 32, 0, shade, wood, 0.3, null));
      this.flat(c, [[8, -46], [28, -26, 28, -4], [27, 14, 14, 22], [22, 8, 21, -8], [20, -28, 8, -46]], "#f3c27a");
      this.flat(c, [[-4, -83], [4, -83], [5, -56, 9, -48], [-8, -48], [-5, -56, -4, -83]], "#6a3320"); for (const y of [-74, -65, -56]) this.line(c, [[-5, y], [5.4, y]], P.crest, 2.6);
      // painted leather band as a brow band
      this.flat(c, [[-21, -31], [2, -38, 24, -31], [30, -21], [2, -29, -27, -20]], lacquer); this.line(c, [[-26, -21], [2, -29.5, 29, -22]], P.crest, 1.8); this.line(c, [[-20, -31], [2, -38, 23, -31]], P.crest, 1.8);
      // eyes that have not opened for a hundred years, wrinkles, soundholes as cheeks
      const out = snapped && this.t > 0.4;
      if (!out) { this.line(c, [[-22, -11], [-14, -3, -6, -9]], INK, 3.2); this.line(c, [[10, -9], [18, -3, 26, -11]], INK, 3.2); this.line(c, [[-17, -3], [-13, -1, -9, -4]], shade, 1.6); this.line(c, [[13, -4], [17, -1, 21, -3]], shade, 1.6); }
      this.flat(c, [[-22, 0], [-21, 11, -10, 13], [-16, 8, -16, 0]], lacquer); this.flat(c, [[26, 0], [25, 11, 14, 13], [20, 8, 20, 0]], lacquer);
      this.shape(c, [[-4, -13], [-14, -23, -28, -13], [-33, -8, -36, -1], [-26, -8, -20, -11], [-12, -14, -5, -9]], "#fffaf0", 2.8); this.shape(c, [[8, -13], [18, -23, 29, -13], [34, -8, 37, -1], [29, -8, 22, -11], [15, -14, 9, -9]], "#fffaf0", 2.8);
      if (out) for (const x of [-15, 18]) { this.line(c, [[x - 5, -9], [x + 5, 0]], INK, 3); this.line(c, [[x + 5, -9], [x - 5, 0]], INK, 3); }
      // strings over the nose, down to the bridge that is his mouth
      for (let i = 0; i < 4; i++) {
        const x0 = -3 + i * 2, x1 = -4 + i * 4, w = ring ? Math.sin(now * 46 + i * 1.8) * ring : 0;
        if (!snapped) this.line(c, [[x0, -84], [(x0 + x1) / 2 + w * 2, -36, x1, 14]], "#fff6da", 1.6);
      }
      this.shape(c, [[-10, 12], [2, 9, 14, 12], [16, 18], [2, 16, -12, 18]], lacquer, 2.6);
      if (snapped) for (const [x, k, y] of [[-3, -1, -50], [-1, -1, -36], [1, 1, -42], [3, 1, -54]]) {      // burst strings curl away
        const q = [[x, -84], [x + k * 4, y - 10, x + k * 14, y - 6], [x + k * 26, y - 2, x + k * 24, y - 14], [x + k * 20, y - 22, x + k * 15, y - 14]];
        this.line(c, q, INK, 4.4); this.line(c, q, "#fff6da", 2);
      }
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    // struck chord: four taut lines cut through the air
    if (atk > 0.19 && atk < 0.42 && this.mode === "ink" && !calm()) {
      c.globalAlpha = this.alpha * clamp((0.42 - atk) / 0.12, 0, 1);
      for (let i = 0; i < 4; i++) { const x = 66 + i * 5, y = -124 + i * 17; this.flat(c, [[x, y], [x + 60, y + 9, x + 122, y + 30], [x + 56, y + 17, x, y]], i % 2 ? "#ffd98a" : "#ffffff"); }
      c.globalAlpha = this.alpha;
    }
    // he plays himself a tune on his own neck
    if (this.state === "win" && this.mode === "ink") for (const k of [0, 1]) {
      const e = calm() ? 0.4 : (now * 0.7 + k * 0.5) % 1, x = S.head[0] - 26 - e * 26, y = S.head[1] - 40 - e * 16 + k * 14;
      c.globalAlpha = this.alpha * Math.sin(e * Math.PI);
      for (const [col, w] of [[INK, 6], [P.crest, 2.8]]) this.line(c, [[x + 3, y - 10], [x - 6, y, x + 3, y + 10]], col, w);
      c.globalAlpha = this.alpha;
    }
    const near = this.arm(c, S, 6, [r.wx, r.wy], 9, 5.4, robe, wood, r.wx < 0 && r.wy < -84 ? -1 : 1);
    sleeve(this, c, S, near, { fall: 30, col: robe, shade: dark, trim: P.trim });
    this.handOn(c, near.h, wood, 5.6);
  },
  /* the plectrum: a fan of ivory as wide as a shovel */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-14, -4], [14, -4], [30, -7, 54, -27], [63, 0, 54, 27], [30, 7, 14, 4], [-14, 4]], this.cel(0, -14, 0, 14, "#fff8e2", "#d3bd92", 0.55));
      this.flat(c, [[46, -20], [54, -25], [61.5, 0, 54, 25], [46, 20], [52, 0, 46, -20]], "#7a2f22"); this.line(c, [[46, -20], [52, 0, 46, 20]], "#e9b04a", 2);
      this.shape(c, [[-14, -4], [8, -4], [8, 4], [-14, 4]], "#7a2f22", 3); for (const i of [-9, -3, 3]) this.line(c, [[i, -3], [i + 3, 3]], "#e9b04a", 1.6);
    });
  },
});
}
