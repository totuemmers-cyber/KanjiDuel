/* ============================================================
   Kanji Duel — more N4 enemies on the bridge in the rain: fox spirit, ninja, warrior monk
   ============================================================ */
"use strict";
{
  const lerp = (a, b, e) => a + (b - a) * e;
  /* where a hand really ends up when it reaches for a point: the weapon is drawn there and never floats */
  const reach = (S, sx, to) => {
    const s = S.spine(sx, S.B.spine - 7), dx = to[0] - s[0], dy = to[1] - s[1], k = Math.min(1, (S.B.arm[0] + S.B.arm[1] - 0.6) / (Math.hypot(dx, dy) || 1));
    return [s[0] + dx * k, s[1] + dy * k];
  };
  /* 0 at rest, 1 in the middle of an attack or a hit */
  const busy = (f, a = 0.08, b = 0.14) => (f.state === "attack" || f.state === "hit" ? clamp(Math.min(f.t / a, (f.dur - f.t) / b), 0, 1) : 0);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const soft = (pts) => pts.slice(1).map((p, i) => (i === pts.length - 2 ? p : [...p, ...mid(p, pts[i + 2])]));

  /* ===== Fox spirit: white mask, five tails, a slim blade and a blue flame ===== */
  const TAIL_W = [3, 7.5, 11.5, 13, 9.5];
  const tail = (f, c, L, curl, white, shade, tip) => {
    const A = [], B = [];
    for (let j = 0; j < 5; j++) { const t = j / 5, y = L * curl * (1.25 * t * t - 0.45 * t), n = curl * (2.5 * t - 0.45), w = TAIL_W[j]; A.push([t * L + n * w, y - w]); B.push([t * L - n * w, y + w]); }
    const end = [L, L * curl * 0.92], back = B.slice().reverse(), all = [A[0], ...soft([...A, end]), back[0], ...soft(back)];
    f.shape(c, all, white);
    f.flat(c, [mid(A[0], B[0]), ...soft([mid(A[0], B[0]), ...[1, 2, 3, 4].map((j) => mid(mid(A[j], B[j]), B[j])), end]), back[0], ...soft(back)], shade);
    const m = mid(A[3], B[3]);
    f.flat(c, [A[3], [...A[4], ...end], [...B[4], ...B[3]], [B[3][0] + 9, lerp(B[3][1], m[1], 0.45)], [m[0] - 5, m[1] + 2], [m[0] + 8, m[1] - 3], [A[3][0] - 3, lerp(A[3][1], m[1], 0.4)]], tip);
    f.line(c, [...all, A[0]], INK, 3.6);
  };
  const flame = (f, c, x, y, k, turn) => {
    const w = calm() ? 0 : Math.sin(f.clock * 9) * 2.2, v = calm() ? 0 : Math.sin(f.clock * 6.3 + 1) * 2;
    f.at(c, x, y, turn, () => {
      c.scale(k, k);
      if (f.mode === "ink") { c.globalAlpha = f.alpha * 0.2; c.beginPath(); c.arc(0, -11, 24 + v * 0.6, 0, Math.PI * 2); c.fillStyle = "#58c4ff"; c.fill(); c.globalAlpha = f.alpha; }
      f.shape(c, [[0, 3], [-12, 2, -11, -10], [-11, -17, -7, -23 + v], [-6, -17, -3, -17], [-3, -28, 3 + w, -37 - v], [4, -26, 8, -20], [10, -22, 10, -26 + w], [15, -10, 10, -3], [7, 3, 0, 3]], "#2f8fe8", 3.4);
      f.flat(c, [[0, 1], [-8, -1, -6, -10], [-2, -14, 1 + w * 0.6, -25], [3, -15, 7, -11], [8, 0, 0, 1]], "#8fe0ff");
      f.flat(c, [[0, 0], [-4, -2, -2, -7], [1, -9, 1, -14], [6, -3, 0, 0]], "#f2fdff");
    });
  };
  defineFoe({
    id: "kitsune", level: "n4", temper: "quick", name: "妖狐", sub: "YŌKO · THE FOX SPIRIT", call: "HER", size: 1.06,
    intro: "Five white tails unfurl above the wet planks, one for every traveller who was quite sure of the answer. You would make a lovely sixth.",
    colors: { foe: "#ff6d4a", deep: "#a3261c", glow: "#ffd9c2", slab: "#a8281e", under: "#1b1330", name: "#fff6e4" },
    palette: { robe: "#f8f0e4", trim: "#dd3d2a", skin: "#f3d2b3", helm: "#2c1d3e", crest: "#ff8a35", cloth: "#dd3d2a" },
    crest: [
      { fill: "#2c1d3e", d: "M20 40Q50 6 80 40L90 84 74 76 70 90H30L26 76 10 84Z" },
      { fill: "#fff6ea", d: "M24 46Q14 14 20-14 38 0 46 26ZM76 46Q86 14 80-14 62 0 54 26Z" },
      { fill: "#dd3d2a", d: "M28 34Q21 14 23-3 34 8 39 26ZM72 34Q79 14 77-3 66 8 61 26Z" },
      { fill: "#fff6ea", d: "M20 42Q34 24 50 24 66 24 80 42 78 58 64 68L56 86Q50 91 44 86L36 68Q22 58 20 42Z" },
      { fill: "#d9c3cf", d: "M50 24Q66 24 80 42 78 58 64 68L56 86Q53 89 50 89Z", opacity: ".75" },
      { fill: "#dd3d2a", d: "M50 26 57 38 50 50 43 38ZM22 56 38 62 36 66ZM78 56 62 62 64 66ZM27 66 39 68 40 72ZM73 66 61 68 60 72Z" },
      { fill: "#dd3d2a", d: "M24 41Q36 40 47 58 34 60 24 41ZM76 41Q64 40 53 58 66 60 76 41Z" },
      { fill: "#1a1020", d: "M29 45Q38 46 44 56 34 56 29 45ZM71 45Q62 46 56 56 66 56 71 45Z" },
      { fill: "#ffd34a", d: "M34 48 41 54 36 53ZM66 48 59 54 64 53Z" },
      { fill: "#1a1020", d: "M43 76H57L50 85Z" },
    ],
    build: { leg: [35, 35], arm: [25, 26], spine: 46, neck: 14, chains: [[1.2, -9, 8, 9, 0.35]], gap: 128, size: 1, hop: 12, drop: [44, -78, 1.68] },
    poses: {
      idle:   pose(-3, -63, 0.02, 0.04, 34, -74, 0.98, 24, 0, -24, 0, 34, -106),
      coil:   pose(-20, -44, -0.14, 0.14, -30, -72, -0.1, 24, 0, -48, 0, 28, -88),
      dash:   pose(14, -50, 0.62, -0.3, -18, -78, -0.06, 50, -10, -52, -16, 48, -100),
      strike: pose(18, -43, 0.74, -0.35, 82, -78, 0.03, 62, 0, -62, 0, -18, -104),
      follow: pose(16, -44, 0.6, -0.3, 70, -98, -0.5, 62, 0, -62, 0, -24, -84),
      hit:    pose(-16, -56, -0.42, -0.25, 22, -66, 0.9, 34, -5, -38, 0, 14, -118),
      win:    pose(-2, -66, -0.05, -0.04, 34, -72, 0.95, 18, 0, -20, 0, 42, -124),
      fall:   pose(2, -62, 0.02, -0.1, 22, -84, 0, 14, -4, 4, 0, 26, -116),
    },
    draw(c, S) {
      const { r, P } = S, white = P.robe, shade = "#c9b3c6", red = P.trim, down = clamp(-r.tilt / 1.4, 0, 1), still = calm();
      // tails: their directions belong to the world, so they settle on the planks when she falls
      const root = S.spine(-6, 1), lean = clamp(r.torso, 0, 0.8), ext = clamp((((this.cloth[0] || [])[3] || {}).vx || 0) / 900, 0, 1);
      for (const i of [4, 0, 3, 1, 2]) {
        const wave = still ? 0 : Math.sin(this.clock * 1.9 + i * 1.3) * 0.055, fan = (i - 2) * (0.45 - lean * 0.14 - ext * 0.1);
        const a = lerp(3.53 + Math.min(0, r.torso) * 0.8 - lean * 0.26 - ext * 0.16 + fan + wave, 3.3 + i * 0.17, down);
        this.at(c, root[0], root[1], a - r.tilt, () => tail(this, c, [68, 82, 94, 100, 100][i], lerp(0.3 + wave * 1.5, -0.2, down), i % 2 ? "#e9dde0" : white, i % 2 ? "#b49cb8" : shade, i % 2 ? "#e2622a" : P.crest));
      }
      const sleeve = (arm, col, dark) => {       // wide sleeve hanging from the forearm
        const g = [Math.sin(r.tilt), Math.cos(r.tilt)], { el, h } = arm, d = clamp(-ext * 14, -14, 0), w = [lerp(el[0], h[0], 0.72), lerp(el[1], h[1], 0.72)];
        const p = [w[0] + g[0] * 27 + d, w[1] + g[1] * 27], q = [el[0] + g[0] * 21 + d, el[1] + g[1] * 21];
        const top = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1, n = [(h[1] - el[1]) / top * 7, -(h[0] - el[0]) / top * 7];
        this.shape(c, [[el[0] + n[0], el[1] + n[1]], [w[0] + n[0], w[1] + n[1]], p, [q[0], q[1] + 4, q[0], q[1]], [el[0] - 7, el[1] + 4, el[0] + n[0], el[1] + n[1]]], col);
        this.flat(c, [[el[0], el[1]], [w[0], w[1]], [p[0] - 1, p[1] - 2], [q[0] + 1, q[1] - 1]], dark);
        this.line(c, [[w[0] + n[0] * 0.8, w[1] + n[1] * 0.8], [p[0] - 1, p[1] - 1]], red, 3.4);
      };
      const far = this.arm(c, S, -7, [r.ox, r.oy], 8, 5, shade, P.skin);
      sleeve(far, shade, "#a48db0");
      this.handOn(c, far.h, P.skin, 5);
      if (this.holds()) flame(this, c, far.h[0] + 1 - lean * 4, far.h[1] - 9, 0.92, -r.tilt - lean * 0.7);
      this.ribbon(c, S, 0, 19, 3, "#3d2a56", "#1f1433");
      this.hakama(c, S, r.bx, r.by, hexTint(red, -0.3), -1);
      this.hakama(c, S, r.fx, r.fy, red, 1);
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-11, 5], [-14, -20, -15, -42], [0, -50, 13, -42], [18, -26, 11, 5], [0, 9, -11, 5]], this.cel(-15, 0, 17, 0, shade, white, 0.42));
        this.flat(c, [[10, -43], [15, -40], [6, -26], [-7, -13], [-11, -13], [1, -27]], red);
        this.flat(c, [[-6, -45], [0, -46], [8, -29], [5, -25]], red);
        this.shape(c, [[-12.5, -14], [13.5, -14], [12.5, 1], [-12, 1]], "#3a2450", 3.4);
        this.line(c, [[-11, -6.5], [12.5, -6.5]], "#f0c04a", 3);
        this.shape(c, [[6, -5], [12, 3, 9, 16], [5, 14], [6, 5, 2, -4]], "#f0c04a", 2.8);
      });
      const hand = reach(S, 6, [r.wx, r.wy]);
      this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
        // hair, far ear, mask, near ear
        this.shape(c, [[-3, 14], [-17, 14, -17, -4], [-15, -20, 2, -20], [14, -18, 12, -4]], this.cel(-16, 0, 12, 0, "#1c1230", P.helm, 0.4));
        const ear = (x, k, col, inn) => {
          this.shape(c, [[x - 8, -11], [x - 11 * k, -28, x - 3 * k, -43], [x + 8, -30, x + 8, -14]], col, 3.6);
          this.flat(c, [[x - 4, -15], [x - 6 * k, -26, x - 2 * k, -35], [x + 4, -26, x + 4, -16]], inn);
        };
        ear(9, -0.4, shade, "#a92c26");
        this.shape(c, [[-9, -9], [-4, -19, 6, -17], [13, -14, 16, -5], [24, 0, 28, 5], [28, 9, 23, 11], [14, 14, 6, 15], [-7, 13, -9, -9]], this.cel(-8, 8, 8, -14, shade, white, 0.36));
        ear(-4, 1, white, red);
        this.flat(c, [[25, 2.6], [29, 5.4], [26.5, 8.6], [22.6, 5]], INK);
        this.line(c, [[24, 9.5], [16, 10, 11, 7]], INK, 1.8);
        this.flat(c, [[0, -7], [7, -8.6, 16.5, 0.6], [6, 2.6, 0, -7]], red);
        if (!this.holds() || this.state === "hit") { this.line(c, [[3.4, -4.4], [8.6, 0.8, 14, -0.8]], INK, 2.4); }
        else {
          this.flat(c, [[3.4, -5], [8.6, -5.6, 14, -0.4], [7, 0.4, 3.4, -5]], INK);
          this.flat(c, [[8.4, -3.8], [11.6, -1.6], [8.6, -1.4]], "#ffd34a");
        }
        this.flat(c, [[8, -16.4], [11.4, -9.8], [8.6, -8], [5, -12.4]], red);
        this.line(c, [[-5.6, 3], [0, 5.4, 6, 5.4]], red, 2.4); this.line(c, [[-3.4, 9.4], [2, 9.8, 7, 8.6]], red, 2.4);
        // cord of the mask with a tassel
        this.line(c, [[-9, 0], [-16, -1]], red, 3);
        this.shape(c, [[-13, -2], [-9, 0], [-10, 17], [-16, 15]], red, 2.6);
      });
      if (this.holds()) this.weapon(c, hand[0], hand[1], r.wa);
      const near = this.arm(c, S, 6, hand, 9, 5.2, white, P.skin);
      sleeve(near, white, shade);
      this.handOn(c, near.h, P.skin, 5);
    },
    weapon(c, x, y, a) {
      this.katana(c, x, y, a, 80, { wide: 0.8, guard: "#f0c04a", grip: "#a8281e", wrap: "#fff0dc" });
    },
  });

  /* ===== Ninja: crouching, sickle and whirling chain ===== */
  const chain = (f, c, pts) => {
    if (f.mode !== "ink") return;
    f.line(c, pts, INK, 6);
    c.setLineDash([4.4, 3.8]); f.line(c, pts, "#c3cbe6", 3); c.setLineDash([]);
  };
  const weight = (f, c, x, y) => { f.ball(c, x, y, 5.6, "#8d97bd", 3.4); f.flat(c, [[x, y - 3.6], [x + 4, y - 3, x + 3.6, y + 0.6]], "#eef2ff"); };
  defineFoe({
    id: "shinobi", level: "n4", temper: "quick", name: "忍者", sub: "NINJA · THE SHADOW", call: "HIM", size: 1.12,
    intro: "The lantern on the bridge goes out, and something low begins to breathe. He was here before the rain. By the time you hear the chain, your answer is already late.",
    colors: { foe: "#a98cff", deep: "#4a2f96", glow: "#e4dbff", slab: "#3b2478", under: "#0b1020", name: "#e9fff8" },
    palette: { robe: "#54488c", trim: "#45dcc0", skin: "#e8c39a", helm: "#3a3068", crest: "#c3cbe6", cloth: "#45dcc0" },
    crest: [
      { fill: "#45dcc0", d: "M74 30 112 12 104 28 116 36 78 44Z" },
      { fill: "#2a9d92", d: "M74 38 108 46 98 54 104 66 74 48Z" },
      { fill: "#5d509c", d: "M50 4Q82 8 82 50 82 76 66 88L50 94 34 88Q18 76 18 50 18 8 50 4Z" },
      { fill: "#322759", d: "M50 4Q82 8 82 50 82 76 66 88L50 94Z", opacity: ".8" },
      { fill: "#45dcc0", d: "M18 34Q50 20 82 34V44Q50 32 18 44Z" },
      { fill: "#e3eaff", stroke: "#1a1230", "stroke-width": "2", d: "M36 26H64V42Q50 37 36 42Z" },
      { fill: "#e8c39a", d: "M24 46Q50 36 76 46L74 62Q50 58 26 62Z" },
      { fill: "#1a1230", d: "M24 44 48 53 46 57 25 51ZM76 44 52 53 54 57 75 51Z" },
      { fill: "#fff", d: "M29 52 45 57 41 60 31 59ZM71 52 55 57 59 60 69 59Z" },
      { fill: "#1a1230", d: "M37 54 42 56 40 60 36 59ZM63 54 58 56 60 60 64 59Z" },
      { fill: "none", stroke: "#1a1230", "stroke-width": "3", d: "M26 63Q50 58 74 63M34 74 50 66 66 74M50 66V90" },
    ],
    build: { leg: [33, 34], arm: [26, 27], spine: 43, neck: 11, chains: [[1.24, -8, 11, 9.5, 1.05], [1.24, -8, 8, 9.5, 0.8]], gap: 100, size: 1, hop: 40, drop: [40, -46, 1.9] },
    poses: {
      idle:   pose(-18, -40, 0.82, -0.3, 50, -50, -0.95, 26, 0, -54, 0, -8, -108),
      coil:   pose(-28, -27, 0.98, -0.45, -30, -76, -2.5, 20, 0, -62, 0, 38, -7),
      dash:   pose(6, -58, 0.62, -0.25, 4, -138, -2.2, 42, -36, -28, -26, 50, -74),
      strike: pose(12, -40, 0.78, -0.4, 66, -84, 0.1, 50, 0, -58, 0, -26, -78),
      follow: pose(12, -37, 0.92, -0.45, 60, -60, 0.5, 50, 0, -60, 0, -26, -66),
      hit:    pose(-18, -48, -0.3, -0.3, 22, -86, -1.7, 34, -6, -42, 0, -44, -100),
      win:    pose(-4, -61, 0.1, 0, 34, -62, -1.05, 20, 0, -24, 0, -10, -132),
      fall:   pose(2, -60, 0.02, -0.1, 22, -80, 0, 14, -4, 4, 0, 26, -114),
    },
    draw(c, S) {
      const { r, P, B } = S, robe = P.robe, lit = "#7c6dc0", dark = "#352b60", wrap = "#a9a3cf", teal = P.trim;
      this.ribbon(c, S, 1, 6, 9, "#27998b", null, false);
      const far = this.arm(c, S, -8, [r.ox, r.oy], 8.5, 5.8, dark, "#6d679a");
      // the chain: whirls over the head at rest, trails behind in the leap
      const hand = reach(S, 7, [r.wx, r.wy]);
      if (this.holds()) {
        const k = busy(this), w = calm() ? 0.6 : this.clock * 8.5, h = far.h;
        const px = lerp(h[0] + Math.cos(w) * 33, h[0] - 34, k), py = Math.min(-6, lerp(h[1] - 17 + Math.sin(w) * 9, h[1] - 8, k));
        if (this.mode === "ink" && k < 0.5) {
          c.globalAlpha = this.alpha * (0.5 - k) * 1.3; c.strokeStyle = "#dfe6ff"; c.lineWidth = 2.6;
          c.beginPath(); c.ellipse(h[0], h[1] - 17, 33, 9, 0, w - 2.3, w - 0.15); c.stroke(); c.globalAlpha = this.alpha;
        }
        chain(this, c, [h, [lerp(h[0], px, 0.4), lerp(h[1], py, 0.4) + 7 * k - 3, px, py]]);
        weight(this, c, px, py);
      }
      this.handOn(c, far.h, "#6d679a", 5.4);
      const leg = (fx, fy, side, col, sh) => {
        const hip = [r.hx + side * 5, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1);
        if (r.tilt > -0.2) kn[1] = Math.min(kn[1], -11);
        this.limb(c, kn, [fx, fy - 8], 7.6, 5.4, sh, 1.15);
        for (const m of [0.35, 0.55, 0.75]) { const x = lerp(kn[0], fx, m), y = lerp(kn[1], fy - 8, m), a = Math.atan2(fy - 8 - kn[1], fx - kn[0]); this.line(c, [[x + Math.sin(a) * 5.4, y - Math.cos(a) * 5.4], [x - Math.sin(a) * 5.4 + 1.5, y + Math.cos(a) * 5.4]], INK, 1.7); }
        this.limb(c, hip, kn, 12.5, 9.5, col, 1.2);
        this.shape(c, [[fx - 8, fy - 10], [fx - 9, fy], [fx + 15, fy], [fx + 15, fy - 6, fx + 5, fy - 11]], col, 3.6);
        this.line(c, [[fx + 8, fy - 5], [fx + 9, fy - 1]], INK, 1.8);
      };
      leg(r.bx, r.by, -1, dark, "#6d679a"); leg(r.fx, r.fy, 1, robe, wrap);
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-12, 7], [-17, -22, -16, -40], [0, -48, 14, -40], [19, -22, 13, 7], [7, 14], [0, 8], [-7, 14]], this.cel(-16, 0, 18, 0, dark, robe, 0.42));
        this.flat(c, [[12, -40], [17, -24, 12, -12], [7, -12], [12, -26, 7, -43]], lit);
        this.line(c, [[-9, -43], [10, -14]], INK, 6.4); this.line(c, [[-9, -43], [10, -14]], "#8f86bd", 3);     // strap
        this.shape(c, [[-14, -10], [15, -10], [15, 0], [-14, 0]], teal, 3.4);
        this.flat(c, [[-12.6, -8.6], [-3, -8.6], [-3, -1.4], [-12.6, -1.4]], "#27998b");
        this.shape(c, [[-6, -3], [-1, -3], [-4, 17], [-11, 15]], teal, 2.8);
      });
      this.ribbon(c, S, 0, 7, 11, teal, "#27998b", false);
      this.at(c, S.head[0] + 1, S.head[1] + 1, r.torso * 0.3 + r.head, () => {
        this.shape(c, [[-10, 9], [-19, 4, -16, -9], [-12, -21, 3, -21], [16, -20, 16, -5], [17, 6, 11, 14], [2, 19, -10, 9]], this.cel(-16, 0, 17, 0, dark, robe, 0.42));
        this.flat(c, [[4, -19], [14, -18, 14, -9], [7, -10, 3, -9]], lit);
        this.flat(c, [[0, -7], [16, -6.6], [16.4, 2.8], [8, 4.6, 0, 2]], P.skin);                      // slit for the eyes
        this.flat(c, [[0, -7], [4, -7], [3, 3], [0, 2]], tint(P.skin, -0.4));
        this.flat(c, [[2, -6.4], [9.4, -2.4], [8.8, -0.2], [2, -3.4]], INK); this.flat(c, [[16.6, -6.4], [11.6, -2.4], [12, -0.2], [16.6, -3.2]], INK);
        if (!this.holds() || this.state === "hit") { this.line(c, [[3.4, -0.6], [6.4, 2, 9.2, 0.2]], INK, 2); this.line(c, [[12, 0.2], [14.2, 1.8, 16.2, -0.6]], INK, 2); }
        else {
          this.flat(c, [[3.6, -2.4], [9, 0], [4.4, 1.6]], "#ffffff"); this.flat(c, [[16.2, -2.2], [12, 0], [15.6, 1.4]], "#ffffff");
          this.flat(c, [[6.2, -1.4], [8.6, -0.2], [6.4, 1]], INK); this.flat(c, [[14.4, -1.2], [12.4, 0], [14, 1]], INK);
        }
        this.line(c, [[1, 3], [8, 5.6, 16, 3.4]], INK, 2.2); this.line(c, [[-5, 11], [4, 11, 11, 6]], "#241b48", 1.8);
        this.shape(c, [[-16, -12], [0, -16, 16, -13], [17, -7], [0, -10, -17, -5]], teal, 3);          // band with its plate
        this.shape(c, [[4, -17.4], [15, -16], [15.6, -6.6], [4, -8]], "#e3eaff", 2.8);
        this.ball(c, -16, -8, 3.6, teal, 3);
      });
      if (this.holds()) {
        const a = [Math.cos(r.wa), Math.sin(r.wa)], butt = [hand[0] - a[0] * 13, hand[1] - a[1] * 13];
        chain(this, c, [butt, [butt[0] - 8, Math.min(-5, butt[1] + 26), S.spine(12, 2)[0], S.spine(12, 2)[1]]]);
        this.weapon(c, hand[0], hand[1], r.wa);
      }
      const near = this.arm(c, S, 7, hand, 8.4, 6, robe, wrap);
      this.handOn(c, near.h, P.skin, 5.4);
    },
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        if (this.state === "defeat") this.at(c, -15, 0, -a, () => { chain(this, c, [[0, 0], [9, -4, 10, 8], [10, 16, 7, 20]]); weight(this, c, 7, 24); });
        this.shape(c, [[-15, -3.4], [42, -3], [42, 3.4], [-15, 3.4]], "#8a5a3a", 3.4);
        for (const i of [-9, -3, 3, 9]) this.line(c, [[i, -2.6], [i + 3, 2.6]], "#e9dcb8", 1.7);
        this.shape(c, [[33, -7], [47, -9], [58, 6, 52, 40], [46, 18, 33, 7]], this.cel(56, 0, 38, 10, "#f4f8ff", "#98a4cc", 0.5), 3.6);
        this.shape(c, [[33, -6], [40, -6], [40, 6], [33, 6]], this.palette.trim, 2.8);
      });
    },
  });

  /* ===== Warrior monk: white cowl, great beads, naginata, an armoury on his back ===== */
  defineFoe({
    id: "sohei", level: "n4", temper: "heavy", name: "僧兵", sub: "SŌHEI · THE WARRIOR MONK", call: "HIM", size: 1.12,
    intro: "He vowed to take a thousand blades on this bridge, and has counted nine hundred and ninety-nine. He bows, wishes you peace and swings a halberd the length of a boat.",
    colors: { foe: "#ecb23c", deep: "#8a5410", glow: "#fff0c0", slab: "#7c4a0e", under: "#141018", name: "#fff6e4" },
    palette: { robe: "#40384f", trim: "#e8a52e", skin: "#d39a6c", helm: "#f6efe0", crest: "#d9d2c4", cloth: "#e8a52e" },
    crest: [
      { fill: "#40384f", d: "M0 100 18 62H82L100 100Z" },
      { fill: "#f8f1e2", d: "M50-6Q82-2 84 40L88 74 68 72 50 82 32 72 12 74 16 40Q18-2 50-6Z" },
      { fill: "#b5a2b8", d: "M50-6Q82-2 84 40L88 74 68 72 50 82Z", opacity: ".85" },
      { fill: "#1a1218", d: "M22 32Q50 18 78 32L77 60Q50 68 23 60Z" },
      { fill: "#d39a6c", d: "M26 34Q50 22 74 34L73 57Q50 64 27 57Z" },
      { fill: "#9c6238", d: "M50 28Q64 28 74 34L73 57Q62 61 50 61Z", opacity: ".6" },
      { fill: "#1a1218", d: "M23 28 48 41 46 49 23 39ZM77 28 52 41 54 49 77 39Z" },
      { fill: "#fff", d: "M29 45 45 50 41 55 31 54ZM71 45 55 50 59 55 69 54Z" },
      { fill: "#1a1218", d: "M37 47 42 50 41 55 37 54ZM63 47 58 50 59 55 63 54Z" },
      { fill: "#d0672b", stroke: "#2a1210", "stroke-width": "2.5", d: "M20 66a8 8 0 1 0 .1 0ZM34 74a8 8 0 1 0 .1 0ZM66 74a8 8 0 1 0 .1 0ZM80 66a8 8 0 1 0 .1 0ZM50 76a10 10 0 1 0 .1 0Z" },
    ],
    build: { leg: [29, 28], arm: [30, 30], spine: 52, neck: 14, chains: [], gap: 124, size: 1.03, hop: 14, drop: [50, -92, 1.66] },
    poses: {
      idle:   pose(-6, -65, 0.04, 0.02, 58, -87, -1.52, 26, 0, -34, 0, 37, -106),
      coil:   pose(-20, -50, -0.16, 0.12, -14, -116, -2.72, 28, 0, -50, 0, 0, 0),
      dash:   pose(8, -56, 0.3, -0.15, 4, -132, -2.95, 44, -14, -46, -14, 0, 0),
      strike: pose(10, -46, 0.56, -0.3, 58, -78, 0.1, 54, 0, -56, 0, 0, 0),
      follow: pose(12, -44, 0.68, -0.35, 50, -56, 0.42, 54, 0, -56, 0, 0, 0),
      hit:    pose(-18, -57, -0.32, -0.25, 28, -92, -1.9, 32, -6, -42, 0, -44, -92),
      win:    pose(-4, -65, -0.04, -0.06, 46, -128, -1.3, 24, 0, -28, 0, 30, -72),
      fall:   pose(12, -60, 0.02, -0.1, 34, -84, 0, 24, -4, 14, 0, 38, -112),
    },
    draw(c, S) {
      const { r, P, B } = S, robe = P.robe, dark = "#282136", lit = "#5f5574", gold = P.trim, white = P.helm, shade = "#b8a9ba", steel = "#c9d0e2", wood = "#9a6236";
      const hand = reach(S, 13, [r.wx, r.wy]), a = [Math.cos(r.wa), Math.sin(r.wa)];
      // the armoury on his back
      this.at(c, r.hx, r.hy, r.torso, () => {
        const fold = clamp(-r.tilt / 1.4, 0, 1) * 0.4, tool = (x, k, len, head) => this.at(c, x, -26, k + fold, () => { this.shape(c, [[-2.6, 0], [2.6, 0], [2.6, -len], [-2.6, -len]], wood, 3.2); c.translate(0, -len); head(); });
        tool(-22, -0.52, 68, () => this.shape(c, [[-13, -7], [13, -7], [13, 7], [-13, 7]], this.cel(-13, 0, 13, 0, "#7a4a2a", "#c08a50", 0.45), 3.4));      // mallet
        tool(-20, -0.24, 78, () => {                                                                   // rake
          this.shape(c, [[-3, 4], [-14, 0, -15, -14], [-9, -6, -5, -5], [-3, -10, -4, -18], [2, -10, 3, -5], [9, -6, 10, -14], [13, 0, 3, 4]], steel, 3.2);
        });
        tool(-13, 0.0, 80, () => {                                                                    // axe
          this.shape(c, [[-3, -5], [-17, -13, -20, -4], [-21, 8, -15, 15], [-10, 7, -3, 6]], this.cel(-20, 0, -3, 0, "#f0f4ff", "#8b95b4", 0.4), 3.4);
          this.shape(c, [[-4, -8], [5, -8], [5, 8], [-4, 8]], "#5b5f7d", 3);
        });
        this.shape(c, [[-34, -52], [-10, -56], [-10, -49], [-34, -45]], wood, 3.4); this.shape(c, [[-30, -26], [-8, -28], [-8, -20], [-30, -18]], wood, 3.4);
      });
      // far arm: a greeting at rest, on the shaft in the fight
      const sh = S.spine(-13, B.spine - 7), along = clamp((sh[0] - hand[0]) * a[0] + (sh[1] - hand[1]) * a[1], -42, -20), k = this.state === "attack" ? busy(this, 0.07, 0.16) : 0;
      const rest = this.state === "attack" ? POSES.sohei.idle : r, to = [lerp(rest.ox, hand[0] + a[0] * along, k), lerp(rest.oy, hand[1] + a[1] * along, k)];
      const far = this.arm(c, S, -13, to, 12, 7.5, dark, tint(P.skin, -0.3));
      const leg = (fx, fy, side, col, gait) => {
        const y = fy - 11, hip = [r.hx + side * 8, r.hy], kn = joint(hip[0], hip[1], fx, y - 7, B.leg[0], B.leg[1], -1);
        // high clogs
        for (const x of [-6, 8]) this.shape(c, [[fx + x - 3, fy - 10], [fx + x + 3, fy - 10], [fx + x + 4, fy], [fx + x - 4, fy]], "#7a4a2a", 3);
        this.shape(c, [[fx - 13, fy - 13], [fx + 18, fy - 13], [fx + 18, fy - 8], [fx - 13, fy - 8]], "#b07a48", 3.2);
        this.shape(c, [[fx - 8, y - 9], [fx - 9, y - 1], [fx + 14, y - 1], [fx + 14, y - 7, fx + 5, y - 10]], side > 0 ? P.skin : tint(P.skin, -0.3), 3.4);
        this.line(c, [[fx + 2, y - 9], [fx + 9, y - 2]], "#d8402c", 2.6);
        this.limb(c, kn, [fx, y - 7], 9.5, 7, gait, 1.15);
        this.line(c, [[lerp(kn[0], fx, 0.62) - 7, lerp(kn[1], y, 0.62)], [lerp(kn[0], fx, 0.62) + 7, lerp(kn[1], y, 0.62)]], gold, 2.2);
        this.limb(c, hip, kn, 15, 14.5, col, 1.25);                                                       // baggy trousers tied at the knee
      };
      leg(r.bx, r.by, -1, shade, dark); leg(r.fx, r.fy, 1, white, robe);
      this.at(c, r.hx, r.hy, r.torso, () => {
        // armour skirt under the robe
        for (const [x, q] of [[-15, -0.3], [15, 0.28], [0, 0]]) this.at(c, x, -5, -q, () => {
          this.shape(c, [[-9.5, 0], [9.5, 0], [12.5, 22], [-12.5, 22]], this.cel(-11, 0, 12, 0, "#6e2a22", "#a8402c", 0.42));
          this.line(c, [[-10, 8], [10.5, 8]], gold, 2); this.line(c, [[-11, 15], [11.5, 15]], gold, 2);
        });
        this.shape(c, [[-18, 2], [-27, -26, -25, -46], [-14, -57, 2, -57], [20, -56, 25, -44], [30, -24, 18, 2]], this.cel(-26, 0, 28, 0, dark, robe, 0.42));
        this.flat(c, [[21, -48], [28, -28, 17, -4], [11, -4], [21, -26, 15, -52]], lit);
        this.shape(c, [[-24, -50], [-12, -57], [18, -12], [12, -3], [3, -8]], this.cel(-20, 0, 18, 0, "#a86a14", gold, 0.42), 3.4);       // the monk's sash
        this.line(c, [[-17, -50], [11, -9]], "#7c4a0e", 1.8);
        this.shape(c, [[-20, -9], [20, -9], [20, 1], [-20, 1]], white, 3.4);
        this.flat(c, [[-18.5, -7.5], [-5, -7.5], [-5, -0.5], [-18.5, -0.5]], shade);
      });
      this.at(c, S.head[0] + 3, S.head[1] + 1, r.torso * 0.35 + r.head, () => {
        this.shape(c, [[-18, 21], [-20, 6, -18, -8], [-15, -25, 2, -26], [19, -25, 19, -6], [19, 8, 18, 18], [8, 25, 0, 24], [-8, 27, -18, 21]], this.cel(-18, 0, 19, 0, shade, white, 0.42));
        this.flat(c, [[-1, -9], [8, -13, 18.6, -9], [18.8, 5], [9, 9, -1, 5]], P.skin);
        this.flat(c, [[-1, -9], [4, -11], [3, 7], [-1, 5]], tint(P.skin, -0.4));
        this.line(c, [[-1, -9], [8, -13, 18.6, -9]], INK, 2.6); this.line(c, [[18.6, 5], [9, 9, -1, 5], [-3, -2, -1, -9]], INK, 2.6);
        this.flat(c, [[0, -9], [10, -4], [9, 0.6], [0, -4]], INK); this.flat(c, [[19, -9], [13, -4], [13.6, 0.4], [19, -4]], INK);
        if (!this.holds() || this.state === "hit") { this.line(c, [[2, 0.4], [5.6, 4, 9.2, 1.6]], INK, 2.2); this.line(c, [[13.4, 1.6], [16, 3.6, 18.4, 0.4]], INK, 2.2); }
        else {
          this.flat(c, [[2, -1.8], [9, 1.2], [3, 3.6]], "#fff"); this.flat(c, [[18.4, -1.6], [13.6, 1.2], [17.6, 3.2]], "#fff");
          this.flat(c, [[5.4, -0.4], [8.6, 1.2], [5.6, 2.8]], INK); this.flat(c, [[16.4, -0.2], [14, 1.2], [16, 2.6]], INK);
        }
        this.line(c, [[-14, -6], [-10, 6, -13, 18]], "#8d7c90", 2); this.line(c, [[0, 12], [8, 15, 16, 11]], "#8d7c90", 2); this.line(c, [[-9, -19], [2, -23, 13, -18]], "#8d7c90", 1.8);
      });
      // prayer beads over cowl and chest
      this.at(c, r.hx, r.hy, r.torso, () => {
        for (let j = 0; j <= 8; j++) { const q = Math.PI * (1.02 - j * 0.13), x = 4 + Math.cos(q) * 21, y = -48 + Math.sin(q) * 25; this.ball(c, x, y, j === 4 ? 7 : 5.4, j < 3 ? "#8a3a1e" : "#cf6a2c", 3); this.flat(c, [[x, y - 3.4], [x + 3.6, y - 2.6, x + 3.2, y + 0.8]], "#ffd9a0"); }
      });
      if (this.holds()) this.weapon(c, hand[0], hand[1], r.wa);
      if (this.state === "idle") this.at(c, far.h[0], far.h[1], 0.12, () => { this.shape(c, [[-5, 5], [-5, -5], [-3, -17, 1, -17], [5, -16, 5, -4], [5, 5]], tint(P.skin, -0.12), 3.4); this.line(c, [[1, -14], [1, -5]], "#7a4a2a", 1.6); });
      else this.handOn(c, far.h, tint(P.skin, -0.2), 6.2);
      const near = this.arm(c, S, 13, hand, 11.5, 7.4, robe, P.skin);
      this.handOn(c, near.h, P.skin, 6.6);
    },
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        this.shape(c, [[-80, -3], [52, -3], [52, 3], [-80, 3]], "#b5452f", 3.4);
        this.flat(c, [[-78, 0.6], [50, 0.6], [50, 2.4], [-78, 2.4]], "#7a2a22");
        this.shape(c, [[-84, -4.4], [-74, -4.4], [-74, 4.4], [-84, 4.4]], this.palette.trim, 3);
        this.shape(c, [[56, -4.6], [76, -5, 100, -17], [102, 2, 84, 10], [70, 13, 56, 5]], this.cel(0, -9, 0, 10, "#8f9cbc", "#f2f6ff", 0.45), 3.6);
        this.shape(c, [[46, -5.4], [58, -5.4], [58, 5.4], [46, 5.4]], this.palette.trim, 3);
      });
    },
  });
}
