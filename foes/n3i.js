/* ============================================================
   Kanji Duel — more N3 enemies: Ungaikyō, the haunted mirror, and Menreiki, the spirit of masks
   They share the moonlit bamboo grove with foes/n3.js. Some poses carry extra numbers of their own.
   ============================================================ */
"use strict";
{
const more = (p, extra) => Object.assign(p, extra);
const lerp = (a, b, e) => a + (b - a) * e;
const between = (p, q, e) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const lying = (r) => clamp(-r.tilt / 1.45, 0, 1);                    // 0 = upright, 1 = on the ground
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const oval = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); };
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const spot = (f, c, x, y, rx, ry, a, col) => { if (f.mode === "ink") { oval(c, x, y, rx, ry, a); c.fillStyle = col; c.fill(); } };
/* the ground's own frame, whatever way the body is turned */
const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
/* ribbon that comes to rest on the ground instead of sinking into it */
const trail = (f, c, S, i, low, ...brush) => {
  const pts = f.cloth[i];
  f.cloth[i] = pts.map((p) => (p.y > -low ? { x: p.x, y: -low + (p.y + low) * 0.12 } : p)); const edge = f.ribbon(c, S, i, ...brush); f.cloth[i] = pts; return edge;
};
/* limb with a shadow colour of its own */
const tube = (f, c, a, b, w0, w1, col, dark, bulge = 1.12, ink = 4) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
  f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
    c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
    f.shape(c, null, f.cel(0, -w0, 0, w0, col, dark, 0.6), ink);
  });
};
/* shoulder, elbow, hand; the hand never leaves the reach of the limb */
const bent = (a, to, l1, l2, bend) => {
  const d = Math.hypot(to[0] - a[0], to[1] - a[1]) || 1, h = between(a, to, Math.min(1, (l1 + l2 - 0.5) / d));
  return { a, m: joint(a[0], a[1], h[0], h[1], l1, l2, bend), h };
};

/* ===== Ungaikyō: a bronze mirror a hundred years old, walking about on the cat's legs of its stand =====
   hx, hy = drawer box of the stand · head = how far the disc is tipped in its fork · w, o = near and far bronze hand
   gx, gy, gr = the pale hand that reaches out of the glass, and how far it is out */
defineFoe({
  id: "ungaikyo", level: "n3", temper: "steady", name: "鏡", sub: "UNGAIKYŌ · THE HAUNTED MIRROR", call: "IT", size: 1.04,
  intro: "After a hundred years of copying faces, the mirror has made one of its own. It shows your kanji back to front and sticks out its tongue.",
  colors: { foe: "#57d6ff", deep: "#7c1526", glow: "#d8f8ff", slab: "#14506e", under: "#0a1626", name: "#e6fbff" },
  palette: { robe: "#d0303a", trim: "#f0bf4c", skin: "#eefcff", helm: "#1d4f86", crest: "#57d6ff", cloth: "#5a46b8" },
  crest: [
    { fill: "#5a46b8", stroke: "#140d1c", "stroke-width": "3", d: "M-4 62Q-16 4 22-14 60-28 88-4L74 12Q30 6 14 66Z" },
    { fill: "#d0303a", stroke: "#140d1c", "stroke-width": "3", d: "M-6 38 6 34Q8 84 50 86 92 84 94 34L106 38Q106 100 50 100-6 100-6 38Z" },
    { fill: "#f0bf4c", stroke: "#140d1c", "stroke-width": "3", d: "M50-9A47 49 0 1 0 50.1-9Z" },
    { fill: "#2f9fd6", stroke: "#140d1c", "stroke-width": "2.6", d: "M50 0A38 40 0 1 0 50.1 0Z" },
    { fill: "#eefcff", d: "M51 4A32 36 0 1 0 51.1 4Z" },
    { fill: "#fff", stroke: "#140d1c", "stroke-width": "4", d: "M37 18A12 13 0 1 0 37 44 12 13 0 1 0 37 18ZM67 20A9 11 0 1 0 67 42 9 11 0 1 0 67 20Z" },
    { fill: "#140d1c", d: "M41 27A5 5 0 1 0 41 37 5 5 0 1 0 41 27ZM69 27A4 4 0 1 0 69 35 4 4 0 1 0 69 27ZM22 20Q34 6 50 18L48 23Q34 14 24 25ZM58 17Q68 4 80 16L78 21Q68 11 60 22Z" },
    { fill: "#23254f", stroke: "#140d1c", "stroke-width": "2.6", d: "M26 50Q52 60 78 48 76 70 52 70 30 70 26 50Z" },
    { fill: "#ff5f8f", stroke: "#140d1c", "stroke-width": "3", d: "M42 60Q54 54 66 59 70 84 64 96 54 108 45 96 40 82 42 60Z" },
    { fill: "#fff", opacity: ".55", d: "M18 58 62 4 72 7 22 68ZM27 74 80 16 83 23 33 78Z" },
  ],
  build: { leg: [19, 19], arm: [25, 26], spine: 76, neck: 0, chains: [[1.5, -24, 8, 11, 0.8]], gap: 143, size: 1, hop: 16, drop: [40, -5, 0.05] },
  poses: {
    idle:   more(pose(-6, -36, 0.02, 0.03, -44, -56, 0, 20, 0, -30, 0, 74, -104), { gx: 40, gy: -104, gr: 0 }),
    coil:   more(pose(-22, -31, -0.2, -0.12, -62, -84, 0, 14, 0, -42, 0, 38, -128), { gx: 0, gy: -104, gr: 0 }),
    dash:   more(pose(4, -40, 0.12, 0.05, -78, -120, 0, 34, -14, -30, -10, 40, -150), { gx: 60, gy: -120, gr: 0.3 }),
    strike: more(pose(14, -34, 0.16, 0.1, -76, -112, 0, 42, 0, -28, 0, 72, -154), { gx: 122, gy: -96, gr: 1 }),
    follow: more(pose(14, -33, 0.2, 0.14, -74, -100, 0, 42, 0, -28, 0, 74, -146), { gx: 116, gy: -72, gr: 1 }),
    hit:    more(pose(-18, -36, -0.3, -0.14, -80, -130, 0, 20, -10, -36, 0, 16, -172), { gx: 0, gy: -104, gr: 0 }),
    win:    more(pose(-4, -37, -0.08, -0.07, -44, -58, 0, 18, 0, -26, 0, 84, -124), { gx: 40, gy: -104, gr: 0 }),
    fall:   more(pose(26, -40, -0.06, 0, 0, -168, 0, 37, -8, 51, -14, 69, -132), { gx: 20, gy: -104, gr: 0 }),
  },
  draw(c, S) {
    const { r, P, B } = S, lie = lying(r), now = calm() ? 0 : this.clock, state = this.state, t = this.t, red = P.robe, dim = "#7e1430", gold = P.trim, brass = "#96601f", pale = P.skin, ice = "#9fdcf4", deep = "#1c4c86";
    const down = state === "defeat", hurt = (state === "hit" && t < 0.4) || (down && t > 0.04), flat = 1 - lie * 0.34, reach = num(r.gr, 0);
    const mood = hurt ? "hurt" : state === "win" ? "laugh" : state === "attack" ? (t < 0.17 ? "copy" : t < 0.52 ? "roar" : "mock") : now % 7.5 > 6.9 && state === "idle" ? "copy" : "mock";
    const cs = Math.cos(r.torso), sn = Math.sin(r.torso), on = (x, y) => [r.hx + cs * x * flat - sn * y, r.hy + sn * x * flat + cs * y];
    // walking legs: curved lacquer with a golden paw
    const leg = (side, fx, fy, col, dark, au) => {
      const m = bent(on(side * 19, -2), [fx, fy - 7], B.leg[0], B.leg[1], -1);
      this.shape(c, [[m.h[0] - 7, fy - 8], [m.h[0] - 10, fy], [m.h[0] + 13, fy], [m.h[0] + 14, fy - 7, m.h[0] + 5, fy - 10]], au, 3.4);
      for (const x of [3, 8]) this.line(c, [[m.h[0] + x, fy - 1], [m.h[0] + x - 0.6, fy - 5]], INK, 1.8);
      tube(this, c, m.m, m.h, 6.4, 4.2, col, dark, 1.05); tube(this, c, m.a, m.m, 9.5, 7, col, dark, 1.2); this.ball(c, m.m[0], m.m[1], 4.6, au, 3);
    };
    // thin arms of cast bronze
    const arm = (x, to, bend, col, dark, open) => {
      const m = bent(on(x, -B.spine + 8), to, B.arm[0], B.arm[1], bend), a = Math.atan2(m.h[1] - m.m[1], m.h[0] - m.m[0]);
      this.at(c, m.h[0], m.h[1], a, () => {
        for (const [d, l] of open ? [[-0.75, 12], [-0.25, 14], [0.25, 13], [1.3, 10]] : [[-0.4, 9], [0.1, 10], [0.6, 9]]) tube(this, c, [2, 0], [Math.cos(d) * l, Math.sin(d) * l], 3, 2.2, col, dark, 1, 3);
        this.ball(c, 1, 0, 5.4, col, 3.2);
      });
      tube(this, c, m.m, m.h, 4.6, 3.6, col, dark); tube(this, c, m.a, m.m, 5, 4.4, col, dark); this.ball(c, m.m[0], m.m[1], 5, col, 3.2); this.ball(c, m.a[0], m.a[1], 6, gold, 3.2);
      this.at(c, m.h[0], m.h[1], a, () => this.shape(c, [[-9, -5], [-5, -5], [-5, 5], [-9, 5]], red, 2.6));
    };
    const tassel = (x, y, k) => { const p = on(x, y), low = -p[1] * Math.cos(r.tilt) - p[0] * Math.sin(r.tilt) - r.lift < 34; this.at(c, p[0], p[1], (low && lie > 0.3 ? 1.75 * clamp(lie * 2 - 0.6, 0, 1) : 0) - r.tilt + wave(this, 2.3, k) * 0.13 + (state === "attack" ? 0.3 : 0), () => {
      this.line(c, [[0, 0], [0, 12]], INK, 5); this.line(c, [[0, 0], [0, 12]], "#ff6a5e", 2.4); this.ball(c, 0, 13, 4, gold, 3);
      this.shape(c, [[-4, 16], [4, 16], [6.5, 33], [2, 31], [0, 34], [-2, 31], [-6.5, 33]], this.cel(-6, 0, 6, 0, "#ff6a5e", red, 0.45), 3); this.line(c, [[-4, 19], [4, 19]], gold, 2);
    }); };

    // the silk cover, thrown back like a hood
    const { L: up, R: low } = trail(this, c, S, 0, 10 + lie * 6, lerp(34, 24, lie), lerp(60, 30, lie), P.cloth, hexTint(P.cloth, -0.42));
    world(this, c, S, () => {
      this.line(c, [between(up[7], up[6], 0.4), between(low[7], low[6], 0.4)], gold, 2.8);
      for (const [j, e] of [[2, 0.3], [4, 0.5], [6, 0.26]]) { const p = between(up[j], low[j], e); dot(this, c, p[0], p[1], 4, "#cfc6ff"); dot(this, c, p[0] + 1.7, p[1] - 0.9, 3.1, P.cloth); }
    });
    arm(50, [r.ox, r.oy], state === "win" || state === "idle" ? 1 : -1, "#a8712a", "#5e3514", true);
    leg(-1, r.bx, r.by, "#8f1c34", "#54102a", brass);
    this.at(c, r.hx, r.hy, r.torso, () => { c.scale(flat, 1);
      // fork that carries the disc
      this.shape(c, [[-51, -92], [-62, -100, -68, -88], [-66, -84], [-68, -34, -22, -16], [22, -16], [70, -34, 66, -84], [68, -88], [62, -100, 51, -92], [56, -40, 0, -26], [-56, -40, -51, -92]], this.cel(-66, 0, 66, 0, dim, red, 0.34), 4.4);
      this.line(c, [[-60, -82], [-60, -40, -20, -21]], "#ff7a68", 2.2); this.line(c, [[61, -82], [62, -40, 24, -21]], "#ff7a68", 2.2);
      for (const s of [-1, 1]) this.shape(c, [[s * 50, -90], [s * 62, -101, s * 69, -87], [s * 66, -78], [s * 53, -78]], gold, 3.4);
    });
    tassel(-60, -80, 0); tassel(60, -80, 1);
    leg(1, r.fx, r.fy, red, dim, gold);
    this.at(c, r.hx, r.hy, r.torso, () => { c.scale(flat, 1);
      // drawer box with carved apron
      this.shape(c, [[-33, -22], [33, -22], [36, -17], [31, -4], [24, 5, 14, 1], [7, 8, 0, 8], [-7, 8, -14, 1], [-24, 5, -31, -4], [-36, -17]], this.cel(-34, 0, 34, 0, dim, red, 0.34), 4);
      this.shape(c, [[-21, -15], [24, -15], [24, -3], [-21, -3]], this.cel(0, -15, 0, -3, "#e85050", "#a91f35", 0.5), 2.8);
      this.line(c, [[-34, -19], [34, -19]], gold, 2.4); this.ball(c, 2, -10, 3, gold, 2.4); this.line(c, [[-3, -7], [2, 0, 7, -7]], gold, 2);
      for (const x of [-29, 29]) this.flat(c, [[x - 3, -14], [x + 3, -14], [x + 1.6, -5], [x - 1.6, -5]], gold);
    });
    const D = on(0, -B.spine), tip = r.torso + r.head;
    this.at(c, D[0], D[1], tip, () => { c.scale(flat, 1);
      // hood behind the rim, the bronze with its edge, the glass
      this.shape(c, [[-55, 22], [-66, -30, -40, -53], [-10, -76, 26, -56], [36, -44], [0, -30], [-36, 10]], this.cel(-60, -20, 20, -50, hexTint(P.cloth, -0.4), P.cloth, 0.3), 4);
      oval(c, -5, 1, 49, 52); this.shape(c, null, "#6d3f16", 4.2);
      oval(c, 0, 0, 49, 52); this.shape(c, null, this.cel(-40, -20, 40, 26, "#ffe08a", "#cf8a33", 0.5), 4.2);
      if (this.mode === "ink") for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + 0.2; dot(this, c, Math.cos(a) * 44.6, Math.sin(a) * 47.6, 1.9, brass); }
      oval(c, 0, 0, 40, 43); this.shape(c, null, this.cel(-26, -34, 26, 36, "#57d6ff", "#2487c4", 0.5), 3.6);
      if (this.mode !== "ink") return;
      c.save(); oval(c, 0, 0, 38.4, 41.4); c.clip();
      if (mood === "copy") mirrored(this, c, now); else ghost(this, c, mood, now, reach, pale, ice, deep);
      // hard shine wandering over the glass
      const w = state === "attack" ? (t * 260) % 150 - 60 : calm() ? 2 : ((now * 26) % 190) - 80;
      c.globalAlpha = this.alpha * 0.4;
      this.flat(c, [[w - 34, 50], [w + 16, -50], [w + 30, -50], [w - 20, 50]], "#ffffff"); this.flat(c, [[w - 14, 50], [w + 36, -50], [w + 41, -50], [w - 9, 50]], "#ffffff");
      c.globalAlpha = this.alpha * 0.8; this.flat(c, [[-36, 4], [-37, -24, -16, -38], [-30, -22, -31, 3]], "#ffffff"); c.globalAlpha = this.alpha;
      if (hurt) {                                  // broken into a few big pieces
        const big = down ? clamp((t - 0.1) / 0.3, 0, 1) : 0, C = [[[13, 4], [5, -18], [10, -46]], [[13, 4], [-16, 6], [-44, -4]], [[13, 4], [30, -1], [46, -3]], [[13, 4], [15, 24], [26, 46]]];
        if (big > 0.3) { this.flat(c, [[13, 4], [30, -1], [46, -3], [46, 46], [26, 46], [15, 24]], "#3a1626"); this.line(c, [[24, 10], [30, 28]], "#6d2f3c", 2.4); this.line(c, [[33, 6], [35, 16]], "#6d2f3c", 2.4); }
        for (const q of down ? C : C.slice(0, 3)) { this.line(c, q, INK, 1.8 + big * 2.2); this.line(c, q.map(([x, y]) => [x - 2, y - 1.6]), "#ffffff", 1.4); }
      }
      c.restore();
    });
    this.at(c, D[0], D[1], tip, () => { c.scale(flat, 1);
      // tongue: it alone hangs out over the rim
      if (mood === "mock" || (hurt && down)) {
        const s = wave(this, 3.1) * 3, k = hurt ? 0.82 : 1;
        this.shape(c, [[-5, 17], [5, 13, 16, 16], [19, 34 * k, 17 + s * 0.5, 50 * k], [12 + s, 64 * k, 3 + s, 56 * k], [-5, 44 * k, -5, 17]], this.cel(-6, 0, 18, 0, "#c22f6a", "#ff6f9d", 0.32), 3.4);
        this.line(c, [[5, 20], [8, 36 * k, 7 + s * 0.6, 48 * k]], "#a01f58", 2.2);
      }
      // front fold of the cover and the crest of the frame
      this.shape(c, [[-53, -10], [-58, -44, -22, -58], [6, -66, 24, -54], [18, -43, 6, -47], [0, -38, -12, -43], [-18, -32, -28, -34], [-31, -22, -41, -22], [-42, -10, -53, -10]], this.cel(-50, -14, 14, -52, hexTint(P.cloth, -0.32), P.cloth, 0.4), 4);
      this.line(c, [[22, -52], [16, -46, 6, -50], [-1, -41, -12, -46], [-19, -35, -29, -37], [-33, -25, -42, -25], [-44, -14, -51, -13]], gold, 2.4);
      for (const [x, y] of [[-40, -38], [-20, -51], [2, -57]]) { dot(this, c, x, y, 3.6, "#cfc6ff"); dot(this, c, x + 1.5, y - 0.8, 2.8, P.cloth); }
      this.shape(c, [[20, -51], [17, -62, 25, -63], [27, -73, 34, -66], [43, -67, 40, -57], [46, -48, 36, -43]], this.cel(18, -66, 40, -46, "#ffe08a", "#cf8a33", 0.5), 3.4); this.ball(c, 31, -55, 4.4, red, 2.8);
    });
    // the pale hand out of the glass
    if (reach > 0.05) {
      const a = on(10, -B.spine + 18), h = between(a, [r.gx, r.gy], clamp(reach * 1.05, 0, 1)), v = Math.atan2(h[1] - a[1], h[0] - a[0]), k = lerp(0.5, 1, reach);
      if (this.mode === "ink") for (const [q, w] of [[19, 2.4], [14, 3.2]]) { oval(c, a[0], a[1], q * 0.72, q, 0.2); c.strokeStyle = "#ffffff"; c.lineWidth = w; c.stroke(); }
      if (state === "attack" && t > 0.15 && t < 0.36 && this.mode === "ink" && !calm()) {
        c.globalAlpha = this.alpha * clamp((0.36 - t) / 0.1, 0, 1); this.flat(c, [[h[0] - 20, h[1] - 72], [h[0] + 26, h[1] - 60, h[0] + 20, h[1] + 6], [h[0] + 2, h[1] - 44, h[0] - 20, h[1] - 72]], "#d8f8ff"); this.flat(c, [[h[0] - 32, h[1] - 60], [h[0] + 6, h[1] - 54, h[0] + 6, h[1]], [h[0] - 8, h[1] - 40, h[0] - 32, h[1] - 60]], "#57d6ff"); c.globalAlpha = this.alpha;
      }
      tube(this, c, a, h, 11 * k, 7 * k, pale, ice, 1.02);
      this.at(c, h[0], h[1], v, () => { c.scale(k, k);
        for (const [d, l] of [[1.25, 17], [-1.15, 21], [-0.72, 25], [-0.3, 26], [0.12, 23]]) { const e = [6 + Math.cos(d) * l, Math.sin(d) * l]; tube(this, c, [6, 0], e, 4.4, 3.2, pale, ice, 1, 3.4); this.line(c, [between([6, 0], e, 0.93), between([6, 0], e, 1.04)], "#57b8e0", 3); }
        oval(c, 5, -1, 12, 12.5); this.shape(c, null, this.cel(0, -12, 0, 12, pale, ice, 0.66), 3.4);
        this.flat(c, [[4, -10], [15, -10], [14, 6], [4, 7]], pale); this.line(c, [[2, -6], [10, -2, 12, 5]], "#57b8e0", 1.8); this.line(c, [[0, 0], [5, 2, 7, 8]], "#57b8e0", 1.8);
      });
      if (state === "attack" && t > 0.2 && t < 0.4 && this.mode === "ink" && !calm()) for (const [d, l] of [[-1.5, 17], [-0.8, 21], [-0.1, 19], [0.7, 16]]) {
        const q = (n) => [h[0] + 10 + Math.cos(d) * n, h[1] + Math.sin(d) * n], e = (t - 0.2) * 60; this.line(c, [q(30 + e), q(30 + e + l)], INK, 6.5); this.line(c, [q(30 + e), q(30 + e + l)], "#ffffff", 3.4); }
    }
    arm(-51, [r.wx, r.wy], state === "idle" || state === "win" ? 1 : -1, "#d99b40", brass, state !== "idle" && state !== "win");
  },
  /* no weapon: only the shard that jumps out of the glass when it falls */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => { this.shape(c, [[-20, 5], [-9, -7], [21, 1], [11, 6]], this.cel(-20, 0, 20, 0, "#57d6ff", "#2487c4", 0.55), 3.4); this.flat(c, [[-10, 3], [-4, -4], [2, -2.6], [-3, 4]], "#ffffff"); });
  },
});
/* the face in the glass, looking towards the opponent: near eye left and larger, far eye right and smaller */
function ghost(f, c, mood, now, reach, pale, ice, deep) {
  const sway = calm() ? 0 : Math.sin(now * 1.7) * 1.2, blue = "#2a6fa8";
  c.save(); c.translate(sway, 0);
  f.shape(c, [[-29, -8], [-31, -39, 3, -39], [36, -39, 35, -8], [35, 14, 24, 25], [27, 34, 32, 44], [18, 40, 12, 34], [6, 40, 0, 46], [-4, 38, -10, 34], [-18, 40, -28, 42], [-20, 32, -19, 25], [-29, 12, -29, -8]], f.cel(-30, 0, 36, 0, ice, pale, 0.24), 3);
  const eye = (x, y, w, h, px, py, q) => { oval(c, x, y, w, h); f.shape(c, null, "#ffffff", 3.2); dot(f, c, px, py, q, INK); dot(f, c, px + q * 0.35, py - q * 0.4, q * 0.34, "#fff"); };
  const mouth = (pts) => f.shape(c, pts, "#23254f", 3);
  if (mood === "mock") {
    const shut = !calm() && now % 3.7 < 0.13;
    f.shape(c, [[-22, -8], [-10, 13, 3, -7]], "#ff7fa6", 3);                                              // the lid pulled down
    if (shut) { f.line(c, [[-22, -10], [-10, -4, 3, -10]], INK, 3.4); f.line(c, [[13, -12], [21, -7, 29, -12]], INK, 3.2); }
    else { eye(-9.5, -11, 12, 12, -4, -10, 4.6); eye(21, -12, 8.4, 9.4, 24, -11, 3.6); }
    f.line(c, [[-24, -26], [-12, -36, 1, -26]], INK, 4.4); f.line(c, [[13, -28], [23, -34, 31, -23]], INK, 4);
    f.line(c, [[9, -5], [15, 0, 9, 3]], blue, 2.2);
    mouth([[-18, 9], [8, 17, 31, 5], [30, 23, 10, 26], [-12, 26, -18, 9]]); f.flat(c, [[-15, 11.4], [8, 17.6, 29, 7.4], [28, 12], [8, 22, -13, 16]], "#ffffff");
    for (const x of [-5, 21]) f.line(c, [[x, 13], [x + 0.6, 18.6]], "#23254f", 1.6);
    tube(f, c, [-38, 32], [-17, 5], 5.6, 4.2, pale, ice, 1, 3); f.line(c, [[-18.5, 5], [-16, 1.6]], "#57b8e0", 3);
  } else if (mood === "laugh") {
    f.line(c, [[-22, -8], [-10, -24, 2, -8]], INK, 4.2); f.line(c, [[13, -9], [22, -22, 30, -9]], INK, 3.8);
    f.line(c, [[-25, -26], [-14, -35, -2, -29]], INK, 4); f.line(c, [[14, -30], [23, -35, 31, -26]], INK, 3.6);
    spot(f, c, -20, 1, 6, 3.6, 0, "#ff9fbd"); spot(f, c, 30, 0, 4, 3, 0, "#ff9fbd");
    const o = calm() ? 0 : Math.sin(now * 13) * 1.6;
    mouth([[-19, 3], [7, 9, 31, 2], [32, 29 + o, 8, 31 + o], [-16, 30 + o, -19, 3]]); f.flat(c, [[-16.6, 5], [7, 10.4, 29, 4], [28, 9], [7, 15.6, -15, 10.4]], "#ffffff"); f.flat(c, [[-9, 24], [6, 13, 23, 23], [16, 29 + o, 7, 29 + o], [-3, 29 + o, -9, 24]], "#ff6f9d");
  } else if (mood === "roar") {
    eye(-10, -13, 11, 10, -4, -11, 3.4); eye(20, -13, 8.4, 8.6, 23, -11, 2.8);
    f.shape(c, [[-27, -27], [-12, -33, 5, -13], [0, -15], [-12, -23, -25, -20]], INK, 2); f.shape(c, [[33, -27], [22, -32, 11, -13], [15, -16], [23, -22, 32, -20]], INK, 2);
    mouth([[-21, 7], [2, -4, 29, 4], [34, 34, 7, 37], [-24, 34, -21, 7]]); for (const x of [-15, 17]) f.flat(c, [[x - 1, 3.4], [x + 7, 2], [x + 3.4, 12]], "#ffffff"); f.flat(c, [[-15, 28], [-8, 16, 2, 26], [2, 34, -6, 34]], "#ff6f9d");
  } else {
    const curl = (x, y, s) => { const q = [[x, y]]; for (let i = 1; i < 22; i++) { const a = i * 0.62 + (calm() ? 0 : now * 3); q.push([x + Math.cos(a) * i * s, y + Math.sin(a) * i * s]); } f.line(c, q, INK, 2.8); };
    if (f.state === "defeat") { oval(c, -10, -10, 11.5, 11.5); f.shape(c, null, "#ffffff", 3); oval(c, 20, -11, 9, 9.6); f.shape(c, null, "#ffffff", 3); curl(-10, -10, 0.42); curl(20, -11, 0.34); }
    else { f.line(c, [[-22, -19], [-3, -11], [-22, -3]], INK, 4.2); f.line(c, [[31, -19], [13, -11], [31, -3]], INK, 4); }
    f.line(c, [[-24, -25], [-14, -32, -5, -33]], INK, 3.8); f.line(c, [[14, -33], [22, -32, 31, -25]], INK, 3.6);
    mouth([[-15, 16], [-6, 6, 4, 13], [12, 5, 28, 14], [22, 26, 8, 23], [-8, 28, -15, 16]]);
  }
  c.restore();
}
/* what every mirror does: the samurai himself, the wrong way round */
function mirrored(f, c, now) {
  const navy = "#22315f", gold = "#f0c04a";
  f.flat(c, [[-50, -50], [50, -50], [50, 50], [-50, 50]], "#8fe4ff"); f.flat(c, [[-50, 20], [50, -34], [50, 50], [-50, 50]], "#57c3ee");
  f.shape(c, [[-40, 46], [-34, 26, -10, 22], [18, 20], [36, 28, 40, 46]], "#2f55a4", 3.4); f.shape(c, [[-18, 18], [0, 26, 22, 17], [24, 27], [0, 35, -20, 27]], "#ee3f35", 3.2); f.shape(c, [[18, 20], [30, 24, 44, 18], [44, 28], [28, 32, 18, 26]], "#ee3f35", 3.2);
  f.shape(c, [[-16, -4], [14, -4], [14, 16], [-2, 25, -15, 13]], "#2b1f3c", 3.4); f.flat(c, [[-15, 0], [12, 0], [12, 7], [-14, 8]], "#e8c39a");
  f.flat(c, [[-12, 0.6], [-3, 3.6], [-3, 6.4], [-11, 5.4]], "#fff"); f.flat(c, [[9, 1], [2, 3.6], [2, 6.4], [8, 5.6]], "#fff"); dot(f, c, -6, 4.4, 1.9, INK); dot(f, c, 4.4, 4.4, 1.7, INK);
  f.shape(c, [[-4, -6], [22, -6], [30, 8, 36, 17], [22, 23, 12, 17], [10, 4, -4, -6]], navy, 3.4); f.line(c, [[14, 4], [22, 8, 29, 6]], "#ee3f35", 2.4); f.line(c, [[14, 12], [24, 16, 33, 13]], gold, 2.4);
  f.shape(c, [[-20, -4], [-20, -26, 2, -26], [24, -26, 24, -4], [0, 2, -20, -4]], navy, 3.4); f.flat(c, [[-15, -9], [-14, -21, 0, -22], [-9, -16, -9, -7]], "#5a70b4"); f.shape(c, [[-25, -1], [-22, -9, 0, -8], [20, -7], [18, -1], [0, 0, -25, -1]], gold, 3);
  f.shape(c, [[-6, -14], [-26, -18, -30, -40], [-18, -26, -3, -27], [12, -27, 16, -42], [22, -18, -6, -14]], "#ffe08a", 3.2);
}

/* ===== the old theatre masks: each about 28 wide and 34 high, seen from the front; shut = eyes closed, jaw = 0-1 ===== */
const eyes = (f, c, y, shut, draw) => { if (shut) for (const x of [-6, 6]) f.line(c, [[x - 4, y], [x, y + 3.4, x + 4, y]], INK, 2.4); else draw(); };
const MASKS = {
  oni(f, c, shut, jaw) {                          // demon, green
    const j = jaw * 9;
    for (const s of [-1, 1]) f.shape(c, [[s * 4, -13], [s * 6, -24, s * 14, -28], [s * 16, -18, s * 12, -9]], f.cel(0, -28, 0, -10, "#ffe08a", "#d98f2c", 0.55), 3);
    if (jaw > 0.1) f.shape(c, [[-11, 4], [11, 4], [10, 14 + j], [0, 21 + j, -10, 14 + j]], "#5a1020", 3);
    f.shape(c, [[-13, -8], [-10, -17, 0, -16], [10, -17, 13, -8], [17, 2, 12, 8], [0, 12 - jaw * 5, -12, 8], [-17, 2, -13, -8]], f.cel(-14, 0, 14, 0, "#4cc078", "#1f7d4c", 0.62), 3.4);
    f.shape(c, [[-12, 7 + j], [-6, 9 + j], [6, 9 + j], [12, 7 + j], [10, 16 + j, 4, 18 + j], [-4, 18 + j], [-10, 16 + j, -12, 7 + j]], "#2f9d60", 3);
    f.flat(c, [[-10, 3], [10, 3], [9, 8], [-9, 8]], "#5a1020");
    for (const x of [-8, 5]) { f.flat(c, [[x, 9 + j], [x + 3.4, 9 + j], [x + 1.6, 1 + j * 0.6]], "#fffaf0"); f.flat(c, [[x + (x < 0 ? 5 : -5), 2], [x + (x < 0 ? 9 : -1), 2], [x + (x < 0 ? 7 : -3), 7.6]], "#fffaf0"); }
    f.flat(c, [[-13, -11], [-5, -13, 0, -6], [5, -13, 13, -11], [9, -7, 0, -2], [-9, -7, -13, -11]], INK);
    eyes(f, c, -4, shut, () => { for (const s of [-1, 1]) { f.flat(c, [[s * 11, -6], [s * 9, 1, s * 3, -1], [s * 5, -5, s * 11, -6]], "#ffd84a"); dot(f, c, s * 6.4, -2.6, 1.5, INK); } });
    f.flat(c, [[-3, 0], [3, 0], [4, 3], [-4, 3]], "#1f7d4c");
  },
  hyottoko(f, c, shut) {                          // the fool, blowing at the fire
    f.shape(c, [[-12, -8], [-12, -16, 0, -16], [12, -16, 12, -8], [16, 4, 8, 13], [0, 18, -8, 13], [-16, 4, -12, -8]], f.cel(-13, 0, 13, 0, "#f3b98a", "#c97c50", 0.64), 3.4);
    f.shape(c, [[-13, -7], [-14, -19, 0, -19], [14, -19, 13, -7], [0, -13, -13, -7]], "#fffaf0", 3); for (const [x, y] of [[-8, -12], [0, -16], [8, -12]]) dot(f, c, x, y, 2, "#2f6fc4");
    f.shape(c, [[11, -11], [19, -17], [18, -8], [21, -3], [12, -6]], "#fffaf0", 2.6);
    spot(f, c, -8, 6, 3.6, 3, 0, "#ee6a5a"); f.line(c, [[-10, -7], [-6, -10, -3, -6]], INK, 2.4); f.line(c, [[4, -7], [7, -11, 11, -8]], INK, 2.4);
    eyes(f, c, -2, shut, () => { dot(f, c, -5.6, -1, 4, "#fff"); dot(f, c, 6.4, -2, 3, "#fff"); dot(f, c, -4.8, -0.6, 1.8, INK); dot(f, c, 7, -2, 1.5, INK); });
    f.shape(c, [[1, 4], [10, 2, 17, 4], [19, 8, 17, 11], [8, 14, 2, 11]], "#e07a5a", 2.8); oval(c, 17, 7.6, 2.6, 4); f.shape(c, null, "#5a1020", 2.2);
  },
  okina(f, c, shut) {                             // the old man
    f.shape(c, [[-8, 9], [-11, 22, 0, 32], [11, 22, 8, 9]], f.cel(-8, 0, 8, 0, "#fffaf0", "#cfc4bc", 0.62), 3.2); f.line(c, [[-2, 16], [0, 26]], "#a89c96", 1.6);
    f.shape(c, [[-12, -7], [-12, -17, 0, -17], [12, -17, 12, -7], [15, 5, 8, 12], [0, 15, -8, 12], [-15, 5, -12, -7]], f.cel(-13, 0, 13, 0, "#eec06a", "#b57a30", 0.64), 3.4);
    for (const s of [-1, 1]) { f.shape(c, [[s * 1.6, -9], [s * 4, -15, s * 8, -13], [s * 13, -12, s * 13.4, -4], [s * 10, -8.4, s * 1.6, -9]], "#fffaf0", 2.4); f.line(c, [[s * 12, -2], [s * 9, 4, s * 9, 8]], "#8a5520", 1.6); }
    f.line(c, [[-3, -14.6], [3, -14.6]], "#8a5520", 1.6);
    eyes(f, c, -3, shut, () => { f.line(c, [[-10, -2], [-6, -7, -2, -2]], INK, 2.4); f.line(c, [[2, -2], [6, -7, 10, -2]], INK, 2.4); });
    f.line(c, [[-2, 1], [0, 3, 2, 1]], "#8a5520", 2); f.flat(c, [[-8, 5], [0, 9, 8, 5], [5, 12, 0, 12], [-5, 12, -8, 5]], "#5a2418");
  },
  kitsune(f, c, shut) {                           // the fox
    f.shape(c, [[-14, -25], [-6, -13], [6, -13], [14, -25], [17, -6], [11, 5, 5, 14], [0, 19, -5, 14], [-11, 5, -17, -6]], f.cel(-15, 0, 15, 0, "#fffaf0", "#cdbfcb", 0.64), 3.4);
    for (const s of [-1, 1]) { f.flat(c, [[s * 13, -20], [s * 9, -12], [s * 14.6, -8]], "#d8323c"); f.line(c, [[s * 14, 0], [s * 8, 2]], "#d8323c", 2); f.line(c, [[s * 12, 4.6], [s * 7, 5]], "#d8323c", 2); }
    f.flat(c, [[0, -13], [3, -8], [0, -3], [-3, -8]], "#d8323c");
    eyes(f, c, -3, shut, () => { for (const s of [-1, 1]) { f.flat(c, [[s * 13, -7], [s * 9, 1, s * 3, 0], [s * 5, -5, s * 13, -7]], INK); f.flat(c, [[s * 10.4, -4.6], [s * 8, -0.6, s * 5, -1], [s * 6.4, -3.6, s * 10.4, -4.6]], "#f0b52e"); } });
    f.flat(c, [[-3, 9], [3, 9], [0, 13]], INK); f.line(c, [[-4, 14], [0, 16.4, 4, 14]], INK, 1.6);
  },
  onna(f, c, shut) {                              // the young woman
    f.shape(c, [[-12, -8], [-11, -18, 0, -18], [11, -18, 12, -8], [14, 6, 6, 14], [0, 18, -6, 14], [-14, 6, -12, -8]], f.cel(-13, 0, 13, 0, "#fff6ea", "#d8c0c0", 0.64), 3.4);
    f.flat(c, [[-12.6, 0], [-14, -18, 0, -18], [14, -18, 12.6, 0], [10, -11, 0, -15], [-10, -11, -12.6, 0]], INK);
    spot(f, c, -5, -9.4, 3, 1.5, 0, "#5a4a5c"); spot(f, c, 5, -9.4, 3, 1.5, 0, "#5a4a5c");
    eyes(f, c, -3, shut, () => { for (const s of [-1, 1]) { f.flat(c, [[s * 10, -3], [s * 6, -6.4, s * 2, -2], [s * 6, 0, s * 10, -3]], INK); dot(f, c, s * 6, -2.6, 0.9, "#fff"); } });
    f.line(c, [[-1, 3], [0.6, 4.4, 2, 3]], "#b08c90", 1.6); f.flat(c, [[-5, 8], [-2, 6.4, 0, 7.6], [2, 6.4, 5, 8], [0, 12.6, -5, 8]], "#d8263e");
  },
  karura(f, c, shut) {                            // the bird, red with a golden beak
    f.shape(c, [[-9, -13], [-10, -24], [-3, -19], [0, -28], [3, -19], [10, -24], [9, -13]], "#e9b83a", 3);
    f.shape(c, [[-13, -7], [-12, -17, 0, -17], [12, -17, 13, -7], [15, 5, 7, 11], [0, 14, -7, 11], [-15, 5, -13, -7]], f.cel(-13, 0, 13, 0, "#e2483c", "#98202e", 0.64), 3.4);
    f.line(c, [[-12, -9], [-7, -12, -2, -7]], INK, 3); f.line(c, [[12, -9], [7, -12, 2, -7]], INK, 3);
    eyes(f, c, -4, shut, () => { for (const s of [-1, 1]) { dot(f, c, s * 6.6, -3, 3.8, "#fff3c0"); dot(f, c, s * 6, -2.6, 1.8, INK); } });
    f.shape(c, [[-6, 1], [0, -5, 6, 1], [6, 10, 0, 20], [-6, 10, -6, 1]], f.cel(-6, 0, 6, 0, "#ffd35a", "#d98f2c", 0.55), 2.8); f.line(c, [[-5, 5], [0, 8, 5, 5]], "#8a4a14", 1.6);
  },
  saru(f, c, shut) {                              // the monkey, worn on the sash
    f.shape(c, [[-15, -4], [-15, -18, 0, -19], [15, -18, 15, -4], [19, 0, 15, 5], [10, 17, 0, 17], [-10, 17, -15, 5], [-19, 0, -15, -4]], f.cel(-15, 0, 16, 0, "#a8794e", "#6a4329", 0.62), 3.4);
    f.flat(c, [[-11, -6], [-6, -13, 0, -8], [6, -13, 11, -6], [12, 4, 8, 11], [0, 16, -8, 11], [-12, 4, -11, -6]], "#f0a88a");
    eyes(f, c, -3, shut, () => { for (const s of [-1, 1]) { dot(f, c, s * 5, -3, 3.4, "#fff"); dot(f, c, s * 4.4, -2.6, 1.7, INK); } });
    f.line(c, [[-9, -8], [-5, -9.6, -2, -6.6]], "#6a4329", 2); f.line(c, [[9, -8], [5, -9.6, 2, -6.6]], "#6a4329", 2); dot(f, c, -1.4, 3, 0.9, INK); dot(f, c, 1.4, 3, 0.9, INK);
    f.line(c, [[-6, 8], [0, 11.6, 6, 8]], INK, 2);
  },
};
const FAN = ["oni", "hyottoko", "okina", "karura", "onna", "kitsune"];

/* the large mask on its neck, turned towards the opponent: near half left, far eye smaller. Four faces for four moods */
const mainMask = (f, c, mood, shut, now) => {
  const [lit, dark] = { calm: ["#fff3dc", "#cdb49a"], joy: ["#fff3dc", "#d9b48c"], rage: ["#e03a30", "#8c1626"], grief: ["#c9dcdd", "#7f9aa8"], still: ["#f3e6cf", "#bba48e"] }[mood];
  f.shape(c, [[-20, -14], [-19, -28, 0, -27], [17, -27, 18, -10], [20, 4, 14, 17], [6, 29, -3, 24], [-18, 18, -21, 0]], "#6a4a2c", 4);                     // the wood behind
  f.shape(c, [[-16, -12], [-14, -26, 3, -26], [20, -26, 20, -9], [22, 5, 16, 17], [9, 28, 2, 25], [-14, 18, -17, 1]], f.cel(-18, 0, 20, 0, dark, lit, 0.3), 3.6);
  const shutEyes = () => { f.line(c, [[-10, -3], [-4, 1.6, 2, -3]], INK, 3); f.line(c, [[10, -3], [14, 1, 18, -3]], INK, 2.8); };
  if (mood === "calm" || mood === "still") {
    spot(f, c, -4, -15, 5, 2.6, -0.15, INK); spot(f, c, 13, -15.4, 3.8, 2.4, 0.15, INK);
    if (shut) shutEyes(); else { f.flat(c, [[-12, -3], [-5, -9, 3, -3], [-4, 2, -12, -3]], INK); f.flat(c, [[9, -3], [14, -8.4, 19, -4], [14, 1, 9, -3]], INK); f.flat(c, [[-9, -3.2], [-6, -6, -4, -5.6], [-5, -0.8, -9, -3.2]], "#fff"); f.flat(c, [[10.6, -3.2], [12, -5.6, 13.4, -5.4], [12.6, -1, 10.6, -3.2]], "#fff"); }
    f.line(c, [[8, -2], [11, 5, 6, 6]], dark, 2.4);
    f.flat(c, [[-4, 12], [2, 9.6, 6, 11], [10, 9.4, 15, 10.6], [11, 17.6, 6, 17], [0, 17, -4, 12]], "#d8263e"); f.line(c, [[-3, 12.4], [6, 14.4, 14, 11]], "#5a1020", 1.8);
  } else if (mood === "joy") {
    const o = calm() ? 0 : Math.sin(now * 12) * 1;
    f.line(c, [[-12, -4], [-5, -13, 3, -4]], INK, 3.4); f.line(c, [[9, -5], [14, -12, 19, -5]], INK, 3.2);
    f.line(c, [[-11, -15], [-5, -20, 1, -16]], INK, 3); f.line(c, [[10, -17], [14, -20, 18, -15]], INK, 2.8);
    spot(f, c, -9, 4, 4.6, 3, 0, "#f08a70"); spot(f, c, 18, 2, 2.4, 2.8, 0, "#f08a70"); f.line(c, [[8, -3], [11, 2, 7, 3]], dark, 2.4);
    f.shape(c, [[-8, 7], [6, 11, 18, 5], [18, 18 + o, 7, 20 + o], [-4, 20 + o, -8, 7]], "#5a1020", 2.8); f.flat(c, [[-6, 8.4], [6, 11.6, 16.6, 6.8], [16, 10], [6, 14, -5, 11]], "#fffaf0");
  } else if (mood === "rage") {
    f.flat(c, [[-15, -18], [-11, -13, -10, -18], [-6, -8, 6, -6], [3, -13, -3, -15], [-6, -18, -7, -22], [-10, -19, -15, -18]], INK); f.flat(c, [[20, -18], [17, -14, 17, -19], [14, -9, 7, -6], [8, -13, 12, -15], [14, -18, 15, -22], [18, -19, 20, -18]], INK);
    f.shape(c, [[-10, -8], [-3, -7, 4, -3], [-3, 4, -9, -1]], "#ffd84a", 2.4); f.shape(c, [[19, -8], [14, -7, 9, -3], [14, 3, 18.6, -1]], "#ffd84a", 2.4); dot(f, c, -2, -3, 1.9, INK); dot(f, c, 14, -3.4, 1.6, INK);
    f.line(c, [[4, 4], [8, 1, 12, 4]], "#5a1020", 2.6);
    f.shape(c, [[-10, 8], [6, 4, 19, 7], [19, 20, 8, 22], [-6, 22, -10, 8]], "#3a0a18", 2.8); for (const [x, y, k] of [[-7, 8, 1], [13, 7, 1], [-3, 20.6, -1], [10, 20.6, -1]]) f.flat(c, [[x, y], [x + 4.4, y], [x + 2, y + k * 7]], "#fffaf0");
  } else {
    f.line(c, [[-13, -10], [-6, -15, 0, -20]], INK, 3.4); f.line(c, [[10, -20], [14, -16, 19, -12]], INK, 3.2);
    f.line(c, [[-12, -5], [-5, 2, 2, -5]], INK, 3.2); f.line(c, [[9, -5], [14, 1, 19, -6]], INK, 3);
    f.flat(c, [[-6, 0], [-1, 9, -5, 13], [-10, 10, -6, 0]], "#57b8e8"); f.flat(c, [[14, 0], [18, 7, 14, 10], [11, 7, 14, 0]], "#57b8e8");
    f.shape(c, [[-4, 19], [6, 5, 15, 17], [6, 14, -4, 19]], "#3a2030", 2.6);
  }
  // an old crack, mended with gold
  f.line(c, [[3, -25], [6, -19], [2, -14], [5, -9]], mood === "rage" ? "#ffc84a" : "#d99a2c", 2.2); f.line(c, [[6, -19], [11, -17]], mood === "rage" ? "#ffc84a" : "#d99a2c", 1.8);
};

/* ===== Menreiki: sixty-six old theatre masks that go on dancing without an actor =====
   fa, fs, fr = the fan: angle of its first mask, step to the next, radius · fx2 = how far the front ones fly out · jaw = the demon bites */
defineFoe({
  id: "menreiki", level: "n3", temper: "steady", name: "面霊", sub: "MENREIKI · THE SPIRIT OF MASKS", call: "IT", size: 1.04,
  intro: "Sixty-six theatre masks and not one actor. It has a face for joy, for grief and for rage, and a very old one for pupils who guess.",
  colors: { foe: "#ffd9a0", deep: "#7e1c2c", glow: "#fff3d6", slab: "#2a2036", under: "#c23a34", name: "#fff0d0" },
  palette: { robe: "#33294a", trim: "#e9b04a", skin: "#fff3dc", helm: "#1c1428", crest: "#e9b04a", cloth: "#cf2f3c" },
  crest: [
    { fill: "#e2483c", stroke: "#140d1c", "stroke-width": "3", d: "M22-2Q4-10-8 6-14 26 2 40 14 46 24 38Z" },
    { fill: "#3fae6a", stroke: "#140d1c", "stroke-width": "3", d: "M78-2Q96-10 108 6 114 26 98 40 86 46 76 38Z" },
    { fill: "#e9b04a", stroke: "#140d1c", "stroke-width": "3", d: "M88-2 92-20 104-14 104 6ZM30 4Q28-24 50-24 72-24 70 4Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "4", d: "M-4 12 10 18M-2 30Q4 24 12 30M104 12 90 18M104 28Q96 34 90 28M38-8Q42-14 46-8M54-8Q58-14 62-8" },
    { fill: "#1c1428", stroke: "#140d1c", "stroke-width": "3", d: "M12 50Q8 0 50-2 92 0 88 50L84 74H16Z" },
    { fill: "#fff3dc", stroke: "#140d1c", "stroke-width": "3.4", d: "M20 34Q20 8 50 8 80 8 80 34 82 64 68 80 58 94 50 94 42 94 32 80 18 64 20 34Z" },
    { fill: "#cdaf94", d: "M21.6 34Q21 12 40 9 30 24 32 46 34 70 46 92 38 90 33 79 20 64 21.6 34Z" },
    { fill: "#140d1c", d: "M29 28A7 4 0 1 0 43 27 7 4 0 1 0 29 28ZM58 27A7 4 0 1 0 72 28 7 4 0 1 0 58 27ZM26 46Q36 34 48 47 36 55 26 46ZM54 47Q66 34 75 46 66 55 54 47Z" },
    { fill: "#fff", d: "M33 45Q36 40 40 42 40 49 33 45ZM61 45Q64 40 68 42 68 49 61 45Z" },
    { fill: "#d8263e", d: "M36 71Q44 66 51 69 58 66 66 71 60 82 51 82 42 82 36 71Z" },
    { fill: "none", stroke: "#e09a22", "stroke-width": "3.4", d: "M52 9 57 20 50 29 55 39M57 20 66 23" },
  ],
  build: { leg: [35, 35], arm: [25, 27], spine: 45, neck: 20, chains: [[1.15, -12, 9, 9.5, 0.4]], gap: 137, size: 1, hop: 14 },
  poses: {
    idle:   more(pose(-8, -66, 0.06, -0.02, 34, -86, 0, 12, 0, -26, 0, -56, -100, 0), { fa: -0.3, fs: -0.5, fr: 82, fx2: 0, jaw: 0, spin: 0 }),
    coil:   more(pose(-18, -58, -0.22, 0.14, -30, -112, 0, 10, 0, -36, 0, -46, -78, 0), { fa: -1.75, fs: -0.36, fr: 86, fx2: 0, jaw: 0.3, spin: 0 }),
    dash:   more(pose(2, -64, 0.2, -0.1, 24, -130, 0, 26, -10, -24, -8, -34, -112, 0), { fa: -1.15, fs: -0.4, fr: 86, fx2: 10, jaw: 0.8, spin: 6.2832 }),
    strike: more(pose(12, -57, 0.36, -0.2, 78, -88, 0, 36, 0, -38, 0, -38, -112, 0), { fa: 0.02, fs: -0.42, fr: 86, fx2: 30, jaw: 1, spin: 6.2832 }),
    follow: more(pose(12, -55, 0.42, -0.2, 74, -68, 0, 36, 0, -38, 0, -36, -120, 0), { fa: 0.26, fs: -0.42, fr: 86, fx2: 30, jaw: 0.2, spin: 6.2832 }),
    hit:    more(pose(-18, -62, -0.34, -0.2, 18, -112, 0, 14, -4, -32, 0, 2, -132, 0), { fa: -0.2, fs: -0.52, fr: 90, fx2: 0, jaw: 0, spin: 0 }),
    win:    more(pose(-4, -68, -0.08, -0.06, 38, -122, 0, 12, 0, -22, 0, -56, -128, 0), { fa: -0.34, fs: -0.5, fr: 83, fx2: 0, jaw: 0.4, spin: 0 }),
    fall:   more(pose(-6, -60, 0, 0, 20, -70, 0, 12, -2, 0, 0, -20, -70, 0), { fa: -0.5, fs: -0.52, fr: 80, fx2: 0, jaw: 0, spin: 0 }),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, now = calm() ? 0 : this.clock, state = this.state, t = this.t, down = state === "defeat", robe = P.robe, shade = hexTint(robe, -0.5), light = "#4b3d6a", gold = P.trim, red = P.cloth, wine = "#7e1628", skin = P.skin;
    const mood = down || (state === "hit" && t < 0.42) ? "grief" : state === "win" ? "joy" : state === "attack" && t > 0.1 && t < 0.55 ? "rage" : "calm", blink = down || (state === "idle" && !calm() && now % 4.3 < 0.14);
    const turn = state === "attack" && !calm() ? Math.cos(num(r.spin, 0)) : 1, k = down ? clamp((t - 0.17) / 0.45, 0, 1) : 0, sink = k * k;
    const C = [r.hx - 2, r.hy - 26], fr = num(r.fr, 80), fa = num(r.fa, -0.5), fs = num(r.fs, -0.5), out = num(r.fx2, 0);
    const place = (i) => { const e = (FAN.length - 1 - i) / 5, a = fa + fs * i + wave(this, 1.5, i * 0.9) * 0.035, q = fr + out * e * e + wave(this, 2.1, i * 1.3) * 2; return [C[0] + Math.cos(a) * q, C[1] + Math.sin(a) * q, clamp((a + 1.6) * 0.32, -0.5, 0.5)]; };
    /* the ground, where everything ends: x, height, turn, squash, size of each mask */
    const REST = [[16, 0, -0.26, 0.74, 1], [52, 0, 0.3, 0.76, 0.95], [-164, -5, 1.25, 1, 0.9], [-18, 21, 0.24, 0.74, 0.9], [86, 0, -0.34, 0.76, 0.95], [-80, 15, -0.26, 0.74, 0.95]], ORDER = [3, 5, 2, 4, 1, 0];
    if (down && t > 0.16) {
      world(this, c, S, () => {
        this.foe.kimono.call(this, c, P, sink, light, shade, wine);
        // the great mask, then the small ones, fall where they fall
        const land = (x0, y0, x1, base, a1, sq, size, h, late, draw) => { const e = clamp((t - 0.16 - late) / 0.42, 0, 1), u = e * e; this.at(c, lerp(x0, x1, e), lerp(y0, -base - h * sq * size, u) - Math.sin(e * Math.PI) * 10, a1 * e + Math.sin(e * Math.PI) * 0.5 * (x1 > x0 ? 1 : -1), () => { c.scale(size, size * lerp(1, sq, u)); draw(); }); };
        const small = (i) => { const a = -0.2 - 0.52 * i, [x, base, tw, sq, size] = REST[i]; land(-32 + Math.cos(a) * 94, -88 + Math.sin(a) * 94, x, base, tw, sq, size, 17, 0.02 + i * 0.045, () => MASKS[FAN[i]](this, c, true, 0)); };
        land(-34, -66, -50, 22, 0.16, 0.8, 0.72, 17, 0, () => MASKS.saru(this, c, true, 0));
        ORDER.slice(0, 2).forEach(small);
        land(-42, -124, -122, 0, -0.42, 0.8, 1, 24, 0.06, () => mainMask(this, c, "still", true, 0));
        ORDER.slice(2).forEach(small);
      });
      return;
    }
    const at = FAN.map((_, i) => place(i));
    // cord that strings the masks together
    const cord = (list, w, col) => { this.path(c, [list[0], ...list.slice(1).map((p, j) => (j === list.length - 2 ? p : [p[0], p[1], (p[0] + list[j + 2][0]) / 2, (p[1] + list[j + 2][1]) / 2]))].map((p, j) => (j === 0 ? p.slice(0, 2) : p.length === 3 ? p.slice(0, 2) : p)), true); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    const fine = []; for (let i = 0; i < 11; i++) { const p = i / 2, a = at[Math.floor(p)], b = at[Math.ceil(p)], m = between(a, b, p % 1), d = Math.hypot(m[0] - C[0], m[1] - C[1]) || 1, bow = p % 1 ? 6 : 0; fine.push([m[0] + (m[0] - C[0]) / d * bow, m[1] + (m[1] - C[1]) / d * bow]); }
    cord(fine, 6.4, this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"); if (this.mode === "ink") cord(fine, 2.8, red);
    // sweep of the flail
    if (state === "attack" && t > 0.13 && t < 0.36 && this.mode === "ink" && !calm()) {
      const e = clamp((t - 0.13) / 0.06, 0, 1) * clamp((0.36 - t) / 0.1, 0, 1), a1 = fa - 0.12, a0 = a1 - 1.7; c.globalAlpha = this.alpha * e;
      for (const [q, w, col] of [[fr + out + 6, 15, "#ffe9b8"], [fr + out - 12, 8, "#e03a30"]]) { const p = (a, d) => [C[0] + Math.cos(a) * d, C[1] + Math.sin(a) * d], m = (a0 + a1) / 2; this.flat(c, [p(a0, q - 26), [...p(m, (q + 2) * 1.42 - 12), ...p(a1, q + w * 0.5)], p(a1, q - w * 0.5), [...p(m, (q - 10) * 1.42 - 14), ...p(a0, q - 26)]], col); }
      c.globalAlpha = this.alpha;
    }
    for (let i = FAN.length - 1; i > 0; i--) this.at(c, at[i][0], at[i][1], at[i][2], () => { c.scale(0.9, 0.9); MASKS[FAN[i]](this, c, false, 0); });
    // long hair, far sleeve
    this.ribbon(c, S, 0, 26, 8, P.helm, "#4b3d6a");
    const far = bent(spine(-7, B.spine - 6), [r.ox, r.oy], B.arm[0], B.arm[1], -1), near = bent(spine(7, B.spine - 6), [r.wx, r.wy], B.arm[0], B.arm[1], state === "win" ? 1 : r.wx < 0 ? -1 : 1);
    const drift = clamp(-(((this.cloth[0] || [])[4] || {}).vx || 0) * 0.03, -16, 22);
    /* dancer's sleeve, long enough to hide the hand of nobody */
    const sleeve = (m, col, dark, lining, drop) => {
      const { a, m: el, h } = m, sw = wave(this, 1.9, drop) * 3 - drift, tip = [h[0] + sw + 3, h[1] + drop], heel = [between(el, h, 0.2)[0] + sw * 1.2 - 5, h[1] + drop * 0.94 + 4], dx = h[0] - el[0];
      this.ball(c, h[0] + Math.sign(dx || 1) * 3, h[1] - 1, 4.8, skin, 3.2);
      this.at(c, h[0], h[1], 0, () => { const o = (p) => p.map((v, i) => v - h[i % 2]);
        this.shape(c, [o([h[0], h[1] - 7]), o([h[0] + 5 + sw * 0.4, h[1] + drop * 0.5, ...tip]), o([(tip[0] + heel[0]) / 2, tip[1] + 7, ...heel]), o([el[0] + sw * 0.4 - 3, lerp(el[1], heel[1], 0.45), el[0], el[1] + 4]), o([el[0], el[1] - 7])], this.cel(-20, 0, 8, 0, dark, col, 0.4));
        this.shape(c, [o([h[0] - 1, h[1] - 5]), o([h[0] + 5 + sw * 0.4, h[1] + drop * 0.5, ...tip]), o([tip[0] - 8, tip[1] + 3]), o([h[0] - 3 + sw * 0.4, h[1] + drop * 0.5, h[0] - 4, h[1] + 4])], lining, 2.6);
        this.line(c, [o([heel[0] + 2, heel[1] - 9]), o([(tip[0] + heel[0]) / 2 - 4, tip[1] - 3, tip[0] - 8, tip[1] - 8])], gold, 2.6);
        if (drop > 42) { const [u, v] = o([(h[0] + heel[0]) / 2 + sw * 0.3 - 1, h[1] + drop * 0.56]); for (let i = 0; i < 5; i++) dot(this, c, u + Math.cos(i * 1.2566 - 1.57) * 4, v + Math.sin(i * 1.2566 - 1.57) * 4, 2.6, "#f3e2c4"); dot(this, c, u, v, 2, red); }
      });
      tube(this, c, a, el, 9, 8.4, col, dark); tube(this, c, el, h, 8.6, 7, col, dark, 1.02); this.flat(c, [[el[0], el[1] - 1], [h[0] - 3, h[1] - 1], [h[0] - 5, h[1] + 9], [el[0] + 1, el[1] + 9]], col);
    };
    c.save(); if (Math.abs(turn) < 0.999) { c.translate(r.hx, 0); c.scale(turn < 0 ? Math.min(turn, -0.45) : Math.max(turn, 0.45), 1); c.translate(-r.hx, 0); }
    sleeve(far, hexTint(robe, -0.25), hexTint(robe, -0.62), "#9c2030", 40);
    // white socks, and the long robe with its train
    for (const [x, y] of [[r.bx, r.by], [r.fx, r.fy]]) { this.shape(c, [[x - 6, y - 10], [x - 8, y], [x + 14, y], [x + 15, y - 6, x + 5, y - 11]], this.cel(0, -10, 0, 0, "#fffaf0", "#d9cbbf", 0.6), 3.4); this.line(c, [[x + 9, y - 1], [x + 10, y - 5]], INK, 1.6); }
    const F = r.fx + 7, K = r.bx - 26 - drift * 0.6, low = Math.min(r.fy, r.by) - 5, mid = lerp(r.hy, low, 0.55);
    this.at(c, r.hx, low, 0, () => { const o = (p) => p.map((v, i) => v - (i % 2 ? low : r.hx));
      this.shape(c, [o([r.hx - 12, r.hy - 6]), o([r.hx + 12, r.hy - 6]), o([r.hx + 15, mid, F, low]), o([lerp(F, K, 0.3), low - 9, lerp(F, K, 0.5), low - 1]), o([lerp(F, K, 0.75), low + 7, K, low + 1]), o([r.hx - 20, mid + 6, r.hx - 12, r.hy - 6])], this.cel(-26, 0, 24, 0, shade, robe, 0.4));
      // the front edge folds open: red silk
      this.shape(c, [o([r.hx + 9, r.hy - 4]), o([r.hx + 15, mid, F, low]), o([lerp(F, K, 0.18), low - 8, lerp(F, K, 0.3), low - 5]), o([r.hx + 4, mid, r.hx + 4, r.hy - 4])], this.cel(0, -50, 24, -46, wine, red, 0.36), 3);
      this.line(c, [o([lerp(F, K, 0.36), low - 9]), o([lerp(F, K, 0.6), low - 2, K + 8, low - 5])], gold, 3);
      for (const [x, y, q] of [[lerp(F, K, 0.5), low - 20, 5], [lerp(F, K, 0.74), low - 15, 4]]) { const [u, v] = o([x, y]); for (let i = 0; i < 5; i++) dot(this, c, u + Math.cos(i * 1.2566 - 1.57) * q * 0.8, v + Math.sin(i * 1.2566 - 1.57) * q * 0.8, q * 0.52, "#f3e2c4"); dot(this, c, u, v, q * 0.4, red); }
      this.line(c, [o([r.hx - 3, r.hy + 2]), o([r.hx - 6, mid, lerp(F, K, 0.6), low - 26])], light, 2);
    });
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-11, 2], [-14, -20, -13, -40], [-6, -48, 4, -46], [15, -44, 13, -30], [10, -14, 12, 2]], this.cel(-14, 0, 14, 0, shade, robe, 0.4));
      this.flat(c, [[0, -47], [8, -47], [12, -38], [6, -22], [-1, -36]], "#fff3dc"); this.flat(c, [[3, -47], [8, -47], [10, -40], [6, -30], [2, -38]], red); this.line(c, [[-4, -46], [5, -22], [13, -38]], INK, 2.2);
      this.shape(c, [[-13, -20], [0, -17, 13, -21], [13, -3], [0, 0, -13, -3]], this.cel(-13, 0, 13, 0, "#a86c22", gold, 0.4), 3.6);
      for (const x of [-6, 1, 8]) this.flat(c, [[x - 3, -11], [x, -15], [x + 3, -11], [x, -7]], "#2f8f5a"); this.line(c, [[-12.6, -11], [0, -8.4, 12.6, -11.6]], red, 2);
    });
    if (turn > 0) this.at(c, ...spine(-13, 6), r.torso + 0.12 + wave(this, 1.9) * 0.05, () => { c.scale(0.7, 0.7); MASKS.saru(this, c, false, 0); });      // the monkey rides on the sash
    // head: black hair and the one great mask
    const H = S.head; this.limb(c, spine(1, B.spine - 3), [H[0] - 1, H[1] + 8], 5, 4.6, P.helm);
    this.at(c, H[0] + 1, H[1] - 6, r.torso * 0.3 + r.head, () => {
      this.shape(c, [[-10, -28], [-13, -39, 0, -38], [11, -38, 7, -26]], P.helm, 3.6); this.shape(c, [[-9, -30], [0, -33, 8, -30], [8, -25], [-9, -25]], red, 3);
      this.shape(c, [[-22, -6], [-24, -31, 0, -31], [22, -31, 21, -8], [12, 0], [-8, 24], [-20, 22, -22, -6]], P.helm);
      this.line(c, [[-20, -14], [-16, -27, -4, -28]], "#4b3d6a", 2.4);
      if (turn > 0) { mainMask(this, c, mood, blink, now); this.line(c, [[-17, -4], [-23, -5]], red, 3); }
      else this.line(c, [[-20, -4], [0, 0, 20, -5]], red, 3);
    });
    sleeve(near, robe, shade, red, 46);
    c.restore();
    // the demon leads the flail
    const big = lerp(0.95, 1.75, clamp(out / 30, 0, 1)), bite = state === "attack" && t > 0.17 && !calm() ? (t < 0.24 ? 1 : t < 0.42 ? Math.abs(Math.cos((t - 0.24) * 26)) * 0.9 : 0) : num(r.jaw, 0);
    this.at(c, at[0][0], at[0][1], state === "attack" ? lerp(at[0][2], 0.1, clamp(out / 30, 0, 1)) : at[0][2], () => { c.scale(big, big); MASKS.oni(this, c, false, bite); });
    if (state === "attack" && t > 0.2 && t < 0.38 && this.mode === "ink" && !calm()) for (const [d, l] of [[-1.2, 15], [-0.45, 20], [0.4, 17]]) {
      const q = (n) => [at[0][0] + Math.cos(d) * n, at[0][1] + Math.sin(d) * n], e = 46 + (t - 0.2) * 60; this.line(c, [q(e), q(e + l)], INK, 6.5); this.line(c, [q(e), q(e + l)], "#ffe9b8", 3.4); }
  },
  /* the robe loses its dancer: it drops from full height to a flat heap; k = 0 upright, 1 on the ground */
  kimono(c, P, k, light, shade, wine) {
    this.at(c, lerp(-26, -58, k), 0, 0, () => {
      c.scale(lerp(0.42, 1, k), lerp(3.7, 1.12, k)); const gold = P.trim, red = P.cloth;
      this.shape(c, [[-74, -8], [-60, -30, -22, -25], [10, -31, 34, -20], [60, -20, 82, -6], [84, 0, 76, 0], [-66, 0], [-80, 0, -74, -8]], this.cel(0, -26, 0, 0, P.robe, shade, 0.56));
      this.shape(c, [[40, -18], [62, -18, 82, -6], [84, 0, 76, 0], [52, 0], [60, -10, 40, -18]], this.cel(0, -18, 0, 0, red, wine, 0.55), 3);
      this.shape(c, [[-46, -27], [-20, -22, -16, -6], [-34, 2, -62, -1], [-72, -4, -62, -12]], this.cel(0, -26, 0, 0, light, P.robe, 0.5), 3.4); this.line(c, [[-60, -4], [-38, -3, -22, -7]], gold, 2.4);
      this.shape(c, [[-4, -27], [14, -28], [22, -1], [2, 0]], this.cel(0, -27, 0, 0, gold, "#a86c22", 0.55), 3.2); this.line(c, [[5, -27], [12, -1]], red, 2);
      this.line(c, [[28, -19], [40, -12, 46, -2]], light, 2); this.line(c, [[-76, -5], [-60, -12, -52, -24]], "#fff3dc", 3.4);
    });
  },
});
}
