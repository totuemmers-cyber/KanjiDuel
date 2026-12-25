/* ============================================================
   Kanji Duel — more N2 enemies: Yamaarashi (the blade beast), Jindaiko (the war drum)
   Both carry extra numbers in their poses; draw is called with the Fighter as `this`.
   ============================================================ */
"use strict";
{
  const more = (extra, ...p) => Object.assign(pose(...p), extra);
  const lerp = (a, b, e) => a + (b - a) * e;
  const toward = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
  const lying = (r) => clamp(-r.tilt / 1.4, 0, 1);
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
  const oval = (f, c, x, y, w, h, a, fill, ink) => { c.beginPath(); c.ellipse(x, y, w, h, a, 0, Math.PI * 2); if (ink) f.shape(c, null, fill, ink); else f.flat(c, null, fill); };
  /* how far the figure has moved since the blow: an effect stays where it happened */
  const since = (f, r) => f.offset({ ...r, dash: 1, px: 5 }) - f.offset(r);
  const puff = (f, c, x, y, rad, e) => {
    if (f.mode !== "ink" || e <= 0 || e >= 1) return;
    rad *= Math.min(1, (1 - e) * 2.4);
    for (const [k, fill] of [[1.16, "#8a4a42"], [1, "#f0b98c"]]) for (const [dx, dy, q] of [[0, 0, 1], [-0.9, 0.25, 0.7], [0.85, 0.3, 0.66], [0.2, -0.75, 0.66]]) { c.beginPath(); c.arc(x + dx * rad, y + dy * rad, rad * q * k, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  };
  /* a star of sparks with a hard edge */
  const burst = (f, c, x, y, q, n, e, cols) => {
    if (f.mode !== "ink" || e <= 0 || e >= 1) return;
    const out = 1 - (1 - e) * (1 - e), k = Math.min(1, (1 - e) * 2);
    for (const [m, col] of [[1, cols[0]], [0.58, cols[1]]]) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + 0.3, l = (i % 2 ? 0.42 : 1 - (i % 4) * 0.12) * q * (0.45 + 0.55 * out) * m * k; pts.push([x + Math.cos(a) * l, y + Math.sin(a) * l]); } f.flat(c, pts, col); }
  };

  /* ===== Yamaarashi: a battlefield with legs =====
     The numbers of a pose mean here: h = middle of the body, torso = its pitch (positive = nose down), head = pitch of the skull,
     f = near front paw, w = far front paw, b = near hind paw, o = far hind paw; fan = quills flat 0 to fully spread 1,
     turn = 1 facing the samurai, -1 back turned to him; jaw = open 0-1. */
  const BLOOD = "#e2322c";
  /* everything that sticks in its back points along +x; the lit side is +y */
  const blade = (f, c, len, w, light, dark, tip) => {
    f.shape(c, [[-6, -w * 0.72], [len * 0.62, -w], [len, 0], [len * 0.62, w], [-6, w * 0.72]], f.cel(0, w, 0, -w, light, dark, 0.5), 3.6);
    f.flat(c, [[len * 0.74, -w * 0.72], [len, 0], [len * 0.74, w * 0.72], [len * 0.82, 0]], tip);
  };
  const STUCK = {
    sword: (f, c, len) => {                     // the point outward, for whoever comes next
      f.shape(c, [[-6, -5], [len * 0.6, -7, len, -13], [len * 0.86, 0, len * 0.6, 3.4], [len * 0.3, 5.6, -6, 5]], f.cel(0, 5, 0, -6, "#f2f6fc", "#8e9bb4", 0.52), 3.6);
      f.flat(c, [[len * 0.74, -8], [len, -13], [len * 0.9, -4, len * 0.74, 0.6], [len * 0.8, -4]], BLOOD);
    },
    hilt: (f, c, len) => {                      // left behind, hilt and all
      f.shape(c, [[-6, -4], [len - 24, -4], [len - 24, 4], [-6, 4]], f.cel(0, 4, 0, -4, "#f2f6fc", "#8e9bb4", 0.5), 3.4);
      f.shape(c, [[len - 23, -4], [len + 2, -4.6], [len + 2, 4.6], [len - 23, 4]], "#4a2338", 3.4);
      for (const x of [-17, -10, -3]) f.line(c, [[len + x, -3.4], [len + x + 4, 3.4]], "#e9d7a4", 1.8);
      f.shape(c, [[len - 27, -9], [len - 22, -9], [len - 22, 9], [len - 27, 9]], "#f0b83c", 3);
    },
    spear: (f, c, len) => {
      f.shape(c, [[-6, -2.8], [len - 24, -2.8], [len - 24, 2.8], [-6, 2.8]], "#8c4a30", 3.4);
      f.shape(c, [[len - 24, -3], [len - 16, -9], [len + 4, 0], [len - 16, 9], [len - 24, 3]], f.cel(0, 9, 0, -9, "#f2f6fc", "#8e9bb4", 0.5), 3.6);
      f.shape(c, [[len - 30, -4], [len - 23, -4], [len - 23, 4], [len - 30, 4]], BLOOD, 2.8);
    },
    arrow: (f, c, len) => {
      f.shape(c, [[-6, -2], [len, -2], [len, 2], [-6, 2]], "#d8a860", 3);
      for (const s of [-1, 1]) f.shape(c, [[len - 19, s * 1.8], [len - 13, s * 9], [len + 3, s * 9], [len - 2, s * 1.8]], s > 0 ? "#fff3da" : BLOOD, 2.8);
    },
  };
  // [place on the back 0 = nape, 1 = rump, length, kind]
  const OUTER = [[1, 74, "arrow"], [0.86, 92, "spear"], [0.72, 84, "hilt"], [0.58, 98, "sword"], [0.44, 86, "arrow"], [0.24, 94, "sword"], [0.12, 80, "hilt"], [0, 72, "spear"]];
  defineFoe({
    id: "yamaarashi", level: "n2", temper: "quick", name: "山嵐", sub: "YAMAARASHI · THE BLADE BEAST", call: "IT", size: 1.06,
    intro: "Mountain and storm, say its kanji. Soldiers say nothing: they left their swords in its back and ran. It has kept every one, nicely sharpened.",
    colors: { foe: "#ff5a3a", deep: "#7a1c1a", glow: "#ffd0b8", slab: "#3a2630", under: "#d8322c", name: "#ffe4d4" },
    palette: { robe: "#6a4638", trim: "#f0e2c2", skin: "#f0e2c2", helm: "#2a1a24", crest: "#ffb02e", cloth: "#e2322c" },
    crest: [
      { fill: "#66728a", stroke: "#140d1c", "stroke-width": "3", d: "M50 40 44-18 50-30 56-18ZM50 40 22-12 24-26 36-18ZM50 40 78-12 76-26 64-18ZM50 40 4 4 2-10 16-4ZM50 40 96 4 98-10 84-4ZM50 44-6 28-14 16 2 16ZM50 44 106 28 114 16 98 16Z" },
      { fill: "#e2322c", d: "M45-13 50-27 55-13 50-8ZM24-12 25-23 34-16 32-6ZM76-12 75-23 66-16 68-6ZM7 3 5-7 15-2 16 7ZM93 3 95-7 85-2 84 7ZM-3 26-9 18 3 18 7 25ZM103 26 109 18 97 18 93 25Z" },
      { fill: "#6a4638", stroke: "#140d1c", "stroke-width": "3", d: "M50 4 62 10 74 8 80 20 94 24 90 38 100 50 88 58 88 72 72 74H28L12 72 12 58 0 50 10 38 6 24 20 20 26 8 38 10Z" },
      { fill: "#2a1a24", stroke: "#140d1c", "stroke-width": "3", d: "M22 30Q8 24 14 14 26 12 34 22ZM78 30Q92 24 86 14 74 12 66 22Z" },
      { fill: "#f0e2c2", stroke: "#140d1c", "stroke-width": "3.4", d: "M50 16Q76 16 82 38 84 54 70 66L62 88Q50 98 38 88L30 66Q16 54 18 38 24 16 50 16Z" },
      { fill: "#2a1a24", d: "M28 24Q38 18 43 26L45 74 38 76Q36 62 24 54 18 38 28 24ZM72 24Q62 18 57 26L55 74 62 76Q64 62 76 54 82 38 72 24Z" },
      { fill: "#ffb02e", d: "M24 40 41 49 38 55Q28 54 24 40ZM76 40 59 49 62 55Q72 54 76 40Z" },
      { fill: "#fff6d0", d: "M31 46 37 49 36 53 32 51ZM69 46 63 49 64 53 68 51Z" },
      { fill: "#140d1c", d: "M40 74Q50 68 60 74 60 84 50 87 40 84 40 74Z" },
      { fill: "#fffaf0", stroke: "#140d1c", "stroke-width": "2.4", d: "M36 84 43 88 38 98ZM64 84 57 88 62 98Z" },
    ],
    build: { leg: [17, 15], arm: [17, 15], spine: 30, neck: 8, chains: [], gap: 140, size: 1.06, hop: 22 },
    poses: {
      idle:   more({ fan: 0.6, turn: 1, jaw: 0.15 }, -18, -46, 0.02, 0.12, 48, 0, 0, 26, 0, -62, 0, -40, 0),
      coil:   more({ fan: 0.1, turn: 1, jaw: 0.05 }, -30, -38, 0.1, 0.34, 34, 0, 0, 12, 0, -76, 0, -54, 0),
      dash:   more({ fan: 1, turn: -0.4, jaw: 0.6 }, -4, -56, 0.42, -0.1, 50, -6, 0, 34, -2, -44, -22, -28, -28),
      strike: more({ fan: 0.42, turn: -1, jaw: 0.9 }, 6, -47, -0.1, -0.12, 70, 0, 0, 50, 0, -40, 0, -20, 0),
      follow: more({ fan: 0.28, turn: -1, jaw: 0.7 }, 8, -44, -0.14, -0.2, 70, 0, 0, 50, 0, -40, 0, -20, 0),
      hit:    more({ fan: 0, turn: 1, jaw: 0.9 }, -34, -51, -0.24, -0.4, 34, -12, 0, 8, -2, -74, 0, -52, 0),
      win:    more({ fan: 1, turn: 1, jaw: 0.8 }, -20, -50, -0.2, -0.16, 52, -34, 0, 24, 0, -62, 0, -40, 0),
      fall:   more({ fan: 0, turn: 1, jaw: 0.4 }, -8, -33, 0, 0.12, 66, 0, 0, 44, 0, -66, 0, -48, 0),
    },
    draw(c, S) {
      const { r, P, B } = S, fur = P.robe, dim = hexTint(fur, -0.45), far = hexTint(fur, -0.55), night = P.helm, bone = P.skin, t = this.t, lie = lying(r), jaw = num(r.jaw, 0.15), rest = this.state === "idle";
      const hurt = this.state === "hit" || this.state === "defeat", won = this.state === "win", cos = Math.cos(r.torso), sin = Math.sin(r.torso), on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y];
      // three sweeps, one for each row of steel
      if (this.state === "attack" && !calm() && this.mode === "ink") {
        const k = clamp((t - 0.165) / 0.09, 0, 1), out = clamp((t - 0.26) / 0.16, 0, 1), sx = since(this, r);
        if (k > 0 && out < 1) for (const [q, w, col] of [[152, 9, "#fff0dc"], [128, 8, "#ff5a3a"], [106, 6, "#b4c0d0"]]) {
          const a0 = lerp(-2.0, -0.5, out), a1 = lerp(-1.9, 0.04, k), n = 16, L = [], R = [];
          for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), h = w * Math.sin(Math.min(1, i / n * 1.15) * Math.PI) * (1 - out); L.push([sx + r.hx - 6 + Math.cos(a) * (q + h), -44 + Math.sin(a) * (q * 0.82 + h)]); R.unshift([sx + r.hx - 6 + Math.cos(a) * (q - h * 0.3), -44 + Math.sin(a) * (q * 0.82 - h * 0.3)]); }
          if (a1 > a0) this.flat(c, [...L, ...R], col);
        }
      }
      const T0 = num(r.turn, 1), T = calm() ? 1 : (T0 < 0 ? -1 : 1) * Math.max(0.5, Math.abs(T0)), away = T < 0;
      c.save();
      if (this.state === "defeat") { c.rotate(-r.tilt); c.translate(-52 * lie, -r.lift); }          // it drops on its belly
      c.save(); c.translate(r.hx, 0); c.scale(T, 1); c.translate(-r.hx, 0);
      const leg = (hip, x, y, w, col, claw) => {
        const f = [x, y - 8], kn = joint(hip[0], hip[1], f[0], f[1], B.leg[0], B.leg[1], 1), a = lie ? 0 : clamp(-y / 30, 0, 1);
        kn[1] = Math.min(kn[1], -w * 0.8 - 1);
        this.limb(c, hip, kn, w, w * 0.8, col); this.limb(c, kn, f, w * 0.8, 9, col);
        this.at(c, f[0], f[1], -a * 0.7, () => {
          for (const k of [13, 6, -1]) this.shape(c, [[k - 2, -6], [k + 15, -8, k + 20, 8], [k + 9, 1, k - 3, 4]], claw, 3);
          this.shape(c, [[-12, 8], [-14, -6, 0, -9], [13, -9, 14, 0], [15, 5, 9, 5], [6, 8]], col, 3.6);
          for (const k of [0, 6]) this.line(c, [[k, 5], [k + 2, -1]], tint(fur, -0.75), 2);
        });
      };
      leg(on(34, 12), r.wx, r.wy, 12, far, "#c9b48c"); leg(on(-34, 12), r.ox, r.oy, 14, far, "#c9b48c");
      /* the back: three rows of steel, all bristling together; a wave runs through them from nape to rump */
      const fan = num(r.fan, 0.5), shake = calm() || !rest || this.clock % 3.1 > 0.7 ? 0 : 1;
      const lean = (p) => {
        const f = clamp(fan + (rest || won ? wave(this, 2.6, -p * 4.4) * (won ? 0.05 : 0.17) : 0), 0, 1.05);
        return lerp(lerp(-2.86, -3.3, p), lerp(-1.12, -3.36, p), f) + (shake ? Math.sin(this.clock * 46 + p * 9) * 0.035 : 0);
      };
      const root = (p, inset) => { const q = 1 - p, x = q * q * 36 + 2 * p * q * -14 + p * p * -64, y = q * q * -22 + 2 * p * q * -60 + p * p * -2; return [lerp(x, -4, inset), lerp(y, 14, inset)]; };
      const aim = (p, q, len) => { const y = on(q[0], q[1])[1]; return Math.max(lean(p), -Math.PI - Math.asin(clamp((-9 - y) / len, -1, 1)) - r.torso); };          // no point goes into the ground
      const fallen = this.state === "defeat" ? clamp((t - 0.2) / 0.42, 0, 1) : 0;
      this.at(c, r.hx, r.hy, r.torso, () => {
        // banner of an army that did not get past it
        const flag = () => { const p = 0.33, [x, y] = root(p, 0.1), a = lerp(lean(p), -1.75, 0.3 * (1 - lie)), L = 108, X = (l) => x + Math.cos(a) * l, Y = (l) => y + Math.sin(a) * l, w = (k) => wave(this, 4.6, -k * 2.4) * 3.6 * k, back = this.state === "attack" ? 8 : 0;
          const top = [X(L - 5), Y(L - 5)], low = [X(L - 46), Y(L - 46)], at = (u, k) => [lerp(top[0], low[0], k) - 48 * u, lerp(top[1], low[1], k) + (12 - back) * u + w(u)], m = at(0.42, 0.5);
          this.shape(c, [top, [...at(0.5, 0), ...at(1, 0)], at(0.82, 0.17), at(1.08, 0.36), at(0.8, 0.52), at(1, 0.7), at(0.78, 0.8), at(0.9, 1), [...at(0.45, 1), ...low]], "#f6e8c8", 3.8);
          this.flat(c, [at(0, 0.8), [...at(0.45, 0.8), ...at(0.8, 0.82)], at(0.9, 1), [...at(0.45, 1), ...low]], "#cdb086");
          this.at(c, m[0], m[1], 0.16, () => { this.line(c, [[-10, -2], [-10, 8], [10, 8], [10, -2]], P.cloth, 4); this.line(c, [[0, -10], [0, 8]], P.cloth, 4); });          // 山, like the hill it was carried up
          this.at(c, x, y, a, () => { this.shape(c, [[-6, -2.6], [L, -2.6], [L, 2.6], [-6, 2.6]], "#2c1c26", 3.4); this.ball(c, L + 1, 0, 4, "#f0b83c", 3); });
        };
        OUTER.forEach(([p, len, kind], i) => { if (i === 6) flag(); if (fallen && (i === 1 || i === 6)) return; const q = root(p, 0.1); this.at(c, q[0], q[1], aim(p, q, len), () => STUCK[kind](this, c, len)); });
        for (let i = 8; i >= 0; i--) { const p = i / 8 * 0.96 + 0.02, q = root(p, 0.1); this.at(c, q[0], q[1], aim(p, q, 60) + 0.02, () => blade(this, c, 60, 6, "#cfd9e6", "#76839c", BLOOD)); }
        // body, low and broad
        this.shape(c, [[-56, 24], [-76, 14, -72, -6], [-62, -32, -30, -38], [0, -44, 28, -34], [54, -26, 58, -2], [58, 14, 46, 24], [36, 22], [32, 31], [22, 25], [14, 34], [4, 27], [-6, 35], [-16, 27], [-26, 34], [-36, 26], [-46, 32]], this.cel(0, -36, 0, 34, fur, dim, 0.6), 4.6);
        for (let i = 7; i >= 0; i--) { const p = i / 7 * 0.94 + 0.05, q = root(p, 0.5); this.at(c, q[0], q[1], aim(p, q, 45), () => blade(this, c, 45, 6, "#9ba8bd", "#525c78", BLOOD)); }
        // the fur closes over the lowest row
        this.flat(c, [[-68, 6], [-56, 9], [-50, -3], [-42, 3], [-37, -9], [-28, -1], [-20, -13], [-11, -3], [-2, -14], [7, -3], [17, -12], [24, -2], [34, -8], [54, 0], [45, 20], [-52, 20], [-66, 14]], fur);
        this.line(c, [[-56, 9], [-50, -3], [-42, 3], [-37, -9], [-28, -1], [-20, -13], [-11, -3], [-2, -14], [7, -3], [17, -12], [24, -2]], tint(fur, -0.7), 2.6);
        for (const [x, y] of [[-24, 14], [-8, 10], [6, 17], [-40, 16]]) this.line(c, [[x + 5, y - 5], [x - 3, y], [x + 1, y + 5]], tint(fur, -0.6), 2.2);
      });
      leg(on(-42, 12), r.bx, r.by, 17, fur, bone); leg(on(34, 14), r.fx, r.fy, 15, fur, bone);
      // ruff and head
      const nb = on(46, -6), ha = r.torso * 0.5 + r.head + (rest ? wave(this, 2.6, 1) * 0.03 : 0) + (shake ? Math.sin(this.clock * 46) * 0.012 : 0);
      this.at(c, nb[0], nb[1], ha, () => {
        this.shape(c, [[14, -34], [2, -30], [-6, -38], [-10, -26], [-22, -26], [-18, -14], [-30, -8], [-20, 2], [-30, 14], [-16, 16], [-18, 30], [-4, 26], [2, 38], [12, 28], [24, 30], [30, 0]], this.cel(0, -34, -6, 34, fur, dim, 0.55), 4);
        const ear = (x, y, a, k) => this.at(c, x, y, a - (hurt || this.state === "attack" ? 0.5 : 0) + (calm() || this.clock % 2.3 > 0.2 ? 0 : 0.3), () => { this.shape(c, [[-9 * k, 6], [-18 * k, -6 * k, -9 * k, -14 * k], [0, -21 * k, 9 * k, -14 * k], [17 * k, -5 * k, 9 * k, 6]], night, 3.4); this.flat(c, [[-10 * k, -8 * k], [-2 * k, -20 * k, 9 * k, -11 * k], [0, -13 * k, -10 * k, -8 * k]], bone); });
        ear(25, -27, 0.5, 0.8);
        // lower jaw
        this.at(c, 8, 14, clamp(jaw, 0, 1) * 0.42, () => {
          this.shape(c, [[-8, -6], [44, -5], [52, 0, 45, 6], [24, 13, 4, 15], [-10, 12, -8, -6]], this.cel(0, -6, 0, 14, "#d3bf98", "#8d7560", 0.6), 4);
          this.flat(c, [[0, -7], [44, -6], [40, 0], [4, 3]], "#7a1524"); this.flat(c, [[8, -4], [22, -8, 36, -4], [22, 2, 8, 0]], "#ff7f78");
          this.shape(c, [[36, -3], [44, -3], [42, -13]], "#fffaf0", 2.4);
        });
        // skull: pale, with the two dark stripes; the nose line runs between them
        this.shape(c, [[-16, 16], [-26, 2, -14, -16], [-4, -33, 16, -32], [36, -31, 47, -17], [58, -10, 70, -5], [79, 1, 73, 12], [62, 17, 46, 15], [26, 15, 14, 24], [-4, 30, -16, 16]], this.cel(8, -32, -4, 28, bone, "#b99f7c", 0.66), 4.4);
        this.flat(c, [[-19, 4], [-16, -14, 0, -20], [22, -20, 38, -7], [50, 1, 64, 5], [54, 11, 40, 9], [18, 7, 4, 9], [-8, 12, -19, 4]], night);
        this.flat(c, [[14, -31], [35, -30, 46.6, -16], [54, -10, 65, -6], [54, -4, 45, -8], [30, -20, 14, -31]], night);
        this.shape(c, [[62, -8], [72, -12, 78, -2], [80, 8, 70, 8], [62, 4, 62, -8]], "#1a1018", 3); this.flat(c, [[67, -6], [72, -7, 74, -2], [70, -4]], "#8d8296");
        for (const [x, y] of [[50, 11], [56, 12.6]]) this.line(c, [[x, y], [x + 1.4, y]], night, 2.4);
        if (jaw > 0.1) for (const [x, k] of [[60, 1], [46, 0.7], [36, 0.55]]) this.shape(c, [[x - 4 * k, 13], [x + 4 * k, 13], [x, 13 + 13 * k]], "#fffaf0", 2.6);
        // small burning eyes
        if (lie > 0.6) { cross(this, c, 22, -5, 5.4, bone, 3.4); cross(this, c, 42, -14.5, 2.4, bone, 2.4); }
        else if (hurt) { this.line(c, [[15, -12], [27, -5], [15, 1]], bone, 3.4); this.line(c, [[40, -19], [47, -14], [41, -11]], bone, 2.4); }
        else {
          const blink = !calm() && rest && this.clock % 3.7 < 0.12;
          if (blink) { this.line(c, [[14, -5], [29, -2]], P.crest, 2.4); this.line(c, [[41, -14], [47, -11]], P.crest, 2); }
          else {
            const g = wave(this, 9) * 2;
            this.flat(c, [[17, -7], [6, -12, -3 - g, -21 - g], [2, -8, 15, 1]], "#e8481e");
            this.flat(c, [[13, -11], [30, -4], [26, 3, 18, 2], [13, 0, 13, -11]], P.crest); this.flat(c, [[18, -6], [26, -3], [23, 0.6, 19, 0]], "#fff6c8");
            this.flat(c, [[40, -18.6], [49, -12.6], [46, -9, 42.6, -10.6], [39.6, -13, 40, -18.6]], P.crest); this.flat(c, [[42.6, -15.4], [46.6, -12.4], [43.6, -11.6]], "#fff6c8");
          }
        }
        ear(-6, -21, -0.4, 1);
      });
      c.restore();
      // the swords that came loose
      if (fallen) {
        const e = fallen, y = (h, end) => lerp(-90, end, e * e) - Math.sin(e * Math.PI) * h, turn = (1 - e) * 6.6;
        this.at(c, lerp(r.hx + 20, 132, e), y(60, -5), -1.36 - turn, () => STUCK.hilt(this, c, 66)); this.at(c, lerp(r.hx - 50, -172, e), y(40, -4), 3.1 + turn, () => STUCK.spear(this, c, 62));
        if (e === 1) this.shape(c, [[116, 0], [120, -10, 131, -8], [142, -12, 149, 0]], "#4a2c30", 3.4);
      }
      // sparks where the steel lands
      if (this.state === "attack" && !calm() && this.mode === "ink") {
        const sx = since(this, r);
        burst(this, c, sx + 142, -74, 34, 7, (t - 0.21) / 0.24, ["#ff5a3a", "#fff2c8"]); burst(this, c, sx + 148, -38, 22, 6, (t - 0.23) / 0.24, ["#ffb02e", "#fff8e0"]);
        for (const i of [0, 1, 2]) puff(this, c, r.hx - 50 + i * 44, -5, 9 + i, (t - 0.1 - i * 0.02) / 0.22);
      }
      c.restore();
    },
  });

  /* ===== Jindaiko: the drum of the castle, still on duty =====
     h = middle of the barrel, w and wa = the hand towards the samurai and the angle of its club, o and ob = the other hand and club,
     roar = the painted swirl (0) opens into a face (1); roll = how far the drum has rolled over on its side */
  const SX = 14, RX = 45, RY = 57;                                        // the front rim, seen from the middle of the barrel
  const TAIL = [[-2, -22.4], [17, -23, 23.5, 5], [17, -8, 6, -6], [-4, -5]];
  const spun = (pts, a) => { const s = Math.sin(a), k = Math.cos(a); return pts.map((p) => (p.length > 2 ? [p[0] * k - p[1] * s, p[0] * s + p[1] * k, p[2] * k - p[3] * s, p[2] * s + p[3] * k] : [p[0] * k - p[1] * s, p[0] * s + p[1] * k])); };
  const COMMAS = [-1.05, 1.05, Math.PI].map((a) => spun(TAIL, a));
  const BROWS = [[[-33, -16], [-26, -36, -3, -12], [-14, -16, -24, -17], [-29, -13]], [[3, -12], [24, -36, 32, -18], [24, -17, 14, -16], [6, -9]], [[-8, 20], [-4, 20, 0, 20], [4, 20, 8, 20], [0, 22]]];
  const morph = (a, b, e) => a.map((p, i) => p.map((v, j) => lerp(v, b[i][j], e)));
  /* the drumskin as a face, middle at 0,0 */
  const skinFace = (f, c, roar, open, hurt, dead) => {
    const dark = "#241320", red = "#c01c22";
    COMMAS.forEach((m, i) => { if (i < 2 || roar < 0.6) f.flat(c, morph(m, BROWS[i], roar), dark); });
    for (const [x0, y0, x1, y1, q] of [[-11.3, -6.5, -17, -6, 1], [11.3, -6.5, 17.5, -6, 0.9]]) {
      const x = lerp(x0, x1, roar), y = lerp(y0, y1, roar), k = lerp(9.6, 10.6, roar) * q;
      oval(f, c, x, y, k, k, 0, dark);
      if (dead) { cross(f, c, x, y, 5 * q, "#ffd65a", 3); continue; }
      if (hurt) { const s = x < 0 ? 1 : -1; f.line(c, [[x - 5 * s, y - 5], [x + 5 * s, y], [x - 5 * s, y + 5]], "#ffd65a", 3); continue; }
      const h = lerp(3.4, 7.4, roar) * open;
      if (h < 0.8) f.line(c, [[x - 6, y], [x + 6, y]], "#e8a83a", 1.8);
      else { oval(f, c, x, y, 7 * q, h * q, 0, roar > 0.5 ? "#ff7a1e" : "#ffc23a"); oval(f, c, x + 1.4, y, 3.4 * q, Math.min(h, 4) * q, 0, roar > 0.5 ? "#fff4b8" : dark); }
    }
    const w = lerp(9.6, 25, roar), h = lerp(9.6, 14.5, roar), y = lerp(13, 21, roar);
    oval(f, c, 0, y, w, h, 0, dark);
    if (roar > 0.25) {
      const k = (roar - 0.25) / 0.75; oval(f, c, 0, y + 1, w * 0.84 * k, h * 0.8 * k, 0, red); f.flat(c, [[-13 * k, y + h * 0.7 * k], [-6, y - 1, 1, y + h * 0.3], [8, y - 1, 13 * k, y + h * 0.7 * k], [0, y + h * 0.95 * k, -13 * k, y + h * 0.7 * k]], "#ff8a2e");
      for (const u of [-0.6, -0.2, 0.2, 0.6]) { const x = u * w, z = w * 0.17, s = Math.sqrt(1 - u * u) * h, big = Math.abs(u) > 0.5; f.flat(c, [[x - z, y - s * 0.92], [x + z, y - s * 0.92], [x, y - s + (big ? 13 : 8) * k]], "#fff8e6"); if (big) f.flat(c, [[x - z * 0.9, y + s * 0.9], [x + z * 0.9, y + s * 0.9], [x, y + s - 10 * k]], "#fff8e6"); }
    } else f.line(c, [[-6, 14.6], [0, 17, 6, 14.6]], "#e8a83a", 1.8);
  };
  const beater = (f, c, x, y, a) => f.at(c, x, y, a, () => {
    f.shape(c, [[-15, -4], [16, -5], [42, -10], [51, -9, 52, 0], [51, 9, 42, 10], [16, 5], [-15, 4]], f.cel(0, -10, 0, 10, "#f0c283", "#a9693c", 0.52), 4);
    f.shape(c, [[24, -7.4], [32, -8.8], [32, 8.8], [24, 7.4]], "#2e2a3c", 3); f.line(c, [[45, -7], [45, 7]], "#a9693c", 2); f.line(c, [[-14, -3], [-14, 3]], "#c01c22", 3);
    f.line(c, [[28, -4.6], [28, -3.6]], "#ffc83c", 3.6); f.line(c, [[28, 3.6], [28, 4.6]], "#ffc83c", 3.6);
  });
  /* a hard-edged ring of sound */
  const ring = (f, c, x, y, q, sq, w, col) => { if (f.mode !== "ink" || w < 0.6) return; for (const [lw, s] of [[w + 4, INK], [w, col]]) { c.beginPath(); c.ellipse(x, y, q * sq, q, 0, 0, Math.PI * 2); c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
  defineFoe({
    id: "jindaiko", level: "n2", temper: "heavy", name: "陣太", sub: "JINDAIKO · THE WAR DRUM", call: "IT", size: 1.06,
    intro: "The drummers ran when the castle caught fire. The drum had a stronger sense of duty. Mind the 太 on its banner: one dot short, and it is merely 大.",
    colors: { foe: "#ff3d2e", deep: "#7d1018", glow: "#ffd9a8", slab: "#8a1420", under: "#f0b030", name: "#fff0d0" },
    palette: { robe: "#c4202a", trim: "#f3b934", skin: "#f7e6bf", helm: "#35324a", crest: "#f3b934", cloth: "#ff6a3a" },
    crest: [
      { fill: "none", stroke: "#140d1c", "stroke-width": "13", d: "M8-14A13 13 0 1 0 8 12 13 13 0 1 0 8-14ZM92-14A13 13 0 1 0 92 12 13 13 0 1 0 92-14Z" },
      { fill: "none", stroke: "#8f96b8", "stroke-width": "6.5", d: "M8-14A13 13 0 1 0 8 12 13 13 0 1 0 8-14ZM92-14A13 13 0 1 0 92 12 13 13 0 1 0 92-14Z" },
      { fill: "#c4202a", stroke: "#140d1c", "stroke-width": "3", d: "M50-10Q100-8 100 42 100 94 50 96 0 94 0 42 0-8 50-10Z" },
      { fill: "#35324a", stroke: "#140d1c", "stroke-width": "2.6", d: "M50-3Q92-1 92 43 92 87 50 89 8 87 8 43 8-1 50-3Z" },
      { fill: "none", stroke: "#f3b934", "stroke-width": "6.4", "stroke-linecap": "round", pathLength: "90", "stroke-dasharray": "0 5", d: "M50 1Q88 3 88 43 88 83 50 85 12 83 12 43 12 3 50 1Z" },
      { fill: "#f7e6bf", stroke: "#140d1c", "stroke-width": "2.6", d: "M50 6Q83 8 83 43 83 78 50 80 17 78 17 43 17 8 50 6Z" },
      { fill: "#241320", d: "M20 32Q28 6 48 32 38 26 28 30ZM80 32Q72 6 52 32 62 26 72 30ZM34 26A10.6 10.6 0 1 0 34 47.2 10.6 10.6 0 1 0 34 26ZM66 26A10.6 10.6 0 1 0 66 47.2 10.6 10.6 0 1 0 66 26Z" },
      { fill: "#ff8a1e", d: "M34 30A6.8 6.8 0 1 0 34 43.6 6.8 6.8 0 1 0 34 30ZM66 30A6.8 6.8 0 1 0 66 43.6 6.8 6.8 0 1 0 66 30Z" },
      { fill: "#fff4b8", d: "M35 33.8A3 3 0 1 0 35 39.8 3 3 0 1 0 35 33.8ZM65 33.8A3 3 0 1 0 65 39.8 3 3 0 1 0 65 33.8Z" },
      { fill: "#c01c22", stroke: "#241320", "stroke-width": "4", d: "M50 49Q74 49 74 60 72 75 50 75 28 75 26 60 26 49 50 49Z" },
      { fill: "#fff8e6", d: "M31 51 40 50 36 61ZM60 50 69 51 64 61ZM42 50H49L45 57ZM51 50H58L55 57Z" },
    ],
    build: { leg: [16, 17], arm: [29, 28], spine: 40, neck: 6, chains: [], gap: 146, size: 1.04, hop: 18 },
    poses: {
      idle:   more({ ob: -1.95, roar: 0, roll: 0 }, -10, -85, 0.02, 0, 92, -80, -1.15, 24, 0, -34, 0, -92, -82, 0),
      coil:   more({ ob: -0.22, roar: 0.75, roll: 0 }, -20, -80, -0.14, 0, 62, -140, -1.95, 20, 0, -44, 0, -80, -62, 0),
      dash:   more({ ob: -1.7, roar: 1, roll: 0 }, 0, -90, 0.04, 0, 72, -156, -1.7, 34, -16, -36, -10, -66, -88, 0),
      strike: more({ ob: -2.2, roar: 1, roll: 0 }, 10, -84, 0.16, 0, 104, -96, 0.34, 48, 0, -34, 0, -60, -108, 0),
      follow: more({ ob: -2.3, roar: 1, roll: 0 }, 10, -82, 0.2, 0, 102, -80, 0.6, 48, 0, -34, 0, -60, -100, 0),
      hit:    more({ ob: -2.6, roar: 0.6, roll: 0 }, -22, -86, -0.24, 0, 46, -116, -0.9, 20, -5, -42, 0, -86, -110, 0),
      win:    more({ ob: -2.0, roar: 1, roll: 0 }, -8, -88, -0.06, 0, 78, -128, -1.3, 26, 0, -38, 0, -94, -116, 0),
      fall:   more({ ob: 0, roar: 0, roll: -1.15 }, -8, -58, 0, 0, -32, -106, 0, 74, -8, 58, -10, -96, -13, 0),
    },
    draw(c, S) {
      const { r, P, B } = S, red = P.robe, deep = hexTint(red, -0.5), iron = P.helm, pale = "#8f96b8", gold = P.trim, paper = P.skin, flesh = "#6d76a6", t = this.t, now = this.clock;
      const down = this.state === "defeat", hurt = this.state === "hit" || down, lie = lying(r), rest = this.state === "idle", quiet = calm(), roar = clamp(num(r.roar, 0), 0, 1), roll = num(r.roll, 0);
      const cos = Math.cos(r.torso), sin = Math.sin(r.torso), on = (x, y) => [r.hx + cos * x - sin * y, r.hy + sin * x + cos * y], rim = (a, k = 1) => [SX + Math.cos(a + roll) * RX * k, Math.sin(a + roll) * RY * k];
      c.save();
      if (down) { c.rotate(-r.tilt); c.translate(-40 * lie, -r.lift); }
      /* at rest it keeps itself company: don ... doko, don ... doko */
      const beat = (now * 0.62 + 0.6) % 1, tap = (at) => { const d = (beat - at + 1) % 1; return d < 0.16 ? Math.pow(1 - d / 0.16, 2) : d > 0.86 ? Math.pow((d - 0.86) / 0.14, 3) : 0; };
      const own = quiet ? 0 : rest ? clamp(t / 0.3, 0, 1) : clamp(1 - t / 0.08, 0, 1), tapA = tap(0.3) * own, tapB = Math.max(tap(0), tap(0.44)) * own;
      const drumT = this.state === "attack" ? t - 0.075 : this.state === "win" ? (now % 0.62) : -1, hum = quiet ? [] : rest ? [0, 0.3, 0.44].map((a) => ((beat - a + 1) % 1) / 0.3) : drumT > 0 ? [0, 0.07, 0.14].map((a) => (drumT - a) / 0.3) : [];
      const jolt = quiet ? 0 : rest ? Math.max(tapA, tapB) * 0.012 : drumT > 0 && drumT < 0.2 ? Math.sin(drumT * 90) * 0.03 * (1 - drumT / 0.2) : 0;
      // banner on its back
      const bp = down ? toward(on(-36, -14), [r.hx - 60, -19], lie) : on(-36, -14), ba = down ? lerp(-0.12, -1.62, lie) : r.torso * 0.8 - 0.1 + wave(this, 1.3) * 0.015;
      this.at(c, bp[0], bp[1], ba, () => {
        if (down) c.scale(lerp(1, 0.42, lie), 1); const w = (k) => (down ? 0 : wave(this, 3.8, -k * 2.2) * 3 * k) + (this.state === "attack" ? -6 * k : 0), Y = (k) => -80 + k * 62;
        this.shape(c, [[-3, 10], [-3, -86], [3, -86], [3, 10]], "#5a2c22", 3.8); this.ball(c, 0, -88, 5, gold, 3.4);
        this.shape(c, [[4, -82], [-38, -84], [-38, -78], [4, -76]], "#5a2c22", 3.4);
        this.shape(c, [[-2, Y(0)], [-36, Y(0)], [-37 + w(0.4), Y(0.5), -36 + w(1), Y(0.92)], [-31 + w(1), Y(0.84)], [-26 + w(1), Y(1.04)], [-19 + w(1), Y(0.88)], [-13 + w(1), Y(1.06)], [-8 + w(1), Y(0.9)], [-2 + w(0.6), Y(1)]], "#2b2438", 4);
        // 太, written so that it reads the right way round in the mirror
        for (const l of [[[-31, -60], [-8, -61]], [[-19.5, -71], [-19, -52, -31 + w(0.6), -36]], [[-19.5, -60], [-17, -46, -7 + w(0.6), -37]], [[-19 + w(0.6), -42], [-16.5 + w(0.6), -37]]]) this.line(c, l, gold, 4);
        // the hem has caught fire and does not mind
        if (!down) for (const [x, k] of [[-32, 0], [-22, 2], [-10, 4]]) { const h = 9 + wave(this, 11, k) * 3, y = Y(1) - 1, q = x + w(1); this.flat(c, [[q - 5, y], [q - 6, y - h * 0.6, q - 1, y - h * 1.3], [q + 1, y - h * 0.6, q + 5, y - h * 0.5], [q + 6, y + 3, q, y + 4], [q - 5, y + 3, q - 5, y]], "#ff7a1e"); this.flat(c, [[q - 2.5, y], [q - 2, y - h * 0.5, q, y - h * 0.7], [q + 3, y, q, y + 2.5]], "#ffd84a"); }
      });
      // legs: short, thick, in greaves
      const leg = (a, fx, fy, col, dim, side) => {
        const h = rim(a, 0.86), hip = on(h[0] - 8, h[1]), f = [fx, fy - 9], kn = joint(hip[0], hip[1], f[0], f[1], B.leg[0], B.leg[1], -1), turn = down ? lerp(0, -1.25, lie) : clamp(fy / 40, -0.5, 0) * -0.6;
        this.limb(c, hip, kn, 15, 13, dim); this.limb(c, kn, f, 13, 11, "#8c1a24");
        this.at(c, f[0], f[1], turn, () => {
          this.shape(c, [[-13, -1], [-15, 9], [21, 9], [22, 1, 10, -5], [-6, -5]], this.cel(-14, 0, 20, 0, dim, col, 0.35), 4);
          this.line(c, [[-13, 5.5], [19, 5.5]], gold, 2.4);
          this.shape(c, [[-12, -20], [0, -25, 13, -20], [14, -3], [0, 1, -13, -3]], this.cel(-13, 0, 14, 0, dim, col, 0.4), 4);
          for (const x of [-4.5, 5]) this.line(c, [[x, -20], [x, -3]], tint(iron, -0.6), 2); this.line(c, [[-11, -18.5], [0, -22.5, 12, -18.5]], gold, 2.6);
        });
      };
      leg(1.94, r.bx, r.by, hexTint(iron, 0.02), hexTint(iron, -0.5), -1); leg(1.14, r.fx, r.fy, hexTint(iron, 0.16), hexTint(iron, -0.3), 1);
      this.at(c, r.hx, r.hy, r.torso + jolt, () => {
        // skirt of armour under the barrel
        if (roll > -0.2) for (const [x, k] of [[-32, 0.2], [-12, 0.08], [30, -0.14], [9, -0.03]]) this.at(c, x, 47, k, () => {
          this.shape(c, [[-11, 0], [11, 0], [13, 23], [-13, 23]], this.cel(-12, 0, 12, 0, hexTint(iron, -0.35), hexTint(iron, 0.08), 0.4), 3.8);
          this.line(c, [[-11.5, 10], [11.5, 10]], P.cloth, 2.4); this.line(c, [[-12, 18.5], [12, 18.5]], gold, 2.6);
        });
        // barrel
        this.shape(c, [[14, -58], [-18, -65, -48, -48], [-70, -36, -71, -2], [-70, 34, -48, 47], [-18, 63, 14, 58]], this.cel(0, -56, 0, 56, red, deep, 0.58), 4.8);
        this.flat(c, [[4, -54], [-20, -58, -43, -43], [-52, -37, -57, -28], [-50, -30, -40, -36], [-18, -47, 4, -45]], tint(red, 0.34));
        // rope laced from hoop to hoop
        const F = (a) => [SX + Math.cos(a) * RX, Math.sin(a) * RY], K = (a) => [-48 + Math.cos(a) * 19, Math.sin(a) * 45], zig = [];
        for (let i = 0; i < 5; i++) { zig.push(F(1.78 + i * 0.68)); if (i < 4) zig.push(K(2.02 + i * 0.75)); }
        this.line(c, zig, INK, 9); this.line(c, zig, P.cloth, 5); this.line(c, zig, "#ffb27a", 1.4);
        for (const [w, col] of [[11, INK], [6.5, iron]]) if (this.mode === "ink") { c.beginPath(); c.ellipse(-48, 0, 19, 45, 0, Math.PI * 0.55, Math.PI * 1.45); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
        for (let i = 0; i < 6; i++) { const [x, y] = K(1.98 + i * 0.46); oval(this, c, x, y, 2.6, 2.6, 0, gold); }
        // ring handles for ears
        for (const [a, k] of [[-2.2, 1], [-0.92, 0.94]]) { const e = rim(a, 1.05), out = a + roll, sway = (rest || this.state === "win" ? wave(this, 3.1, a) * 0.08 : 0) + (this.state === "attack" ? 0.3 : 0);
          this.at(c, e[0], e[1], out + Math.PI / 2 + sway, () => { for (const [w, col] of this.mode === "ink" ? [[11, INK], [6.4, pale]] : [[11, this.mode === "rim" ? "#ffd48a" : "#ffffff"]]) { c.beginPath(); c.ellipse(0, -13, 13 * k, 14 * k, 0, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
            this.shape(c, [[-9, 4], [-7, -5], [7, -5], [9, 4]], gold, 3.4); });
        }
        // front hoop with its big studs, then the skin
        oval(this, c, SX, 0, RX, RY, 0, this.cel(-30, 20, 60, -20, deep, tint(red, 0.06), 0.4), 4.4);
        for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9 + roll; const x = SX + Math.cos(a) * 40.5, y = Math.sin(a) * 52.5; oval(this, c, x, y, 3.9, 4.2, 0, INK); oval(this, c, x, y - 0.4, 2.9, 3.2, 0, gold); }
        this.at(c, SX + 1.5, 0, 0, () => {
          oval(this, c, 0, 0, 35, 47, 0, this.cel(-34, 10, 34, -10, "#d2ad78", paper, 0.26), 3.6);
          if (this.mode === "ink") for (const e of hum) if (e > 0.3 && e < 1) for (const [lw, col] of [[3.4, "#c98d4e"]]) { c.beginPath(); c.ellipse(0, 4, 33 * e, 44 * e * 0.96, 0, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = lw * (1 - e * 0.5); c.stroke(); }
          c.save(); c.rotate(roll); if (this.state !== "defeat" && drumT > 0 && drumT < 0.25 && !quiet) c.scale(1 + Math.sin(drumT * 70) * 0.03, 1); c.scale(1.12 + 0.12 * lie - roar * 0.12, 1.4 - 0.2 * lie - roar * 0.14);
          skinFace(this, c, roar, quiet ? 1 : rest && now % 3.3 < 0.16 ? 0 : 1, hurt, down && t > 0.5); c.restore();
          // the skin splits
          const e = down ? clamp((t - 0.3) / 0.25, 0, 1) : 0;
          if (e) { const u = (l) => l.map(([x, y]) => [3 + x * e * 0.88, 20 + y * e * 0.88]);
            const hole = [[-30, 18], [-19, 10], [-13, 14], [-7, 0], [2, 3], [9, -10], [15, -8], [29, -26], [26, -8], [17, 2], [18, 9], [7, 12], [3, 22], [-7, 20], [-14, 28], [-19, 21]];
            this.path(c, u(hole)); if (this.mode === "ink") { c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); } this.flat(c, u(hole), "#4a0f1a"); this.flat(c, u([[-27, 18], [-12, 16], [-5, 3], [3, 6], [11, -6], [20, -14], [10, 6], [0, 15], [-12, 22]]), "#1a0a14");
            for (const p of [[[-19, 10], [-24, -4], [-10, -7], [-7, 0], [-13, 14]], [[18, 9], [28, 14], [14, 25], [7, 12]]]) { this.flat(c, u(p), "#fff6dc"); this.line(c, [...u(p), u(p)[0]], INK, 2.6); }
          }
        });
      });
      // arms
      const arm = (a, to, col, bend, ca, plain) => {
        const s0 = rim(a, 0.94), sh = on(s0[0] + (plain ? 11 : -17) * (1 - lie), s0[1]), l = B.arm[0] + B.arm[1] - 0.6, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]) || 1, h = toward(sh, to, Math.min(1, l / d)), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend);
        if (ca !== null) beater(this, c, h[0], h[1], ca);
        this.limb(c, el, h, 11, 8.5, col, 1.3); this.limb(c, sh, el, 14, 11, col, 1.25);
        this.line(c, [toward(sh, el, 0.45), toward(sh, el, 0.9)], tint(flesh, -0.55), 2.2);
        this.limb(c, toward(el, h, 0.5), toward(el, h, 0.82), 11, 10.5, iron, 1); this.line(c, [toward(el, h, 0.66), toward(el, h, 0.68)], gold, 5);
        this.at(c, h[0], h[1], ca === null ? Math.atan2(h[1] - el[1], h[0] - el[0]) : ca, () => { this.shape(c, [[-9, -8], [0, -12, 8, -8], [12, 0, 8, 9], [0, 12, -9, 8], [-12, 0, -9, -8]], col, 4); for (const x of [-4, 1.5, 7]) this.line(c, [[x, -2], [x, 8]], tint(flesh, -0.6), 2.2); });
        this.plate(c, { sh, el }, iron, gold, P.cloth, 0.94);
      };
      const held = down && t > 0.12;
      const cheer = this.state === "win" ? wave(this, 10.1) * 0.16 : 0;
      arm(Math.PI + lie * 0.5, [r.ox + tapB * 34, r.oy + tapB * 20], flesh, -1, held ? null : num(r.ob, -2) + tapB * 1.75 + cheer);
      arm(-0.06, [r.wx - tapA * 20, r.wy + tapA * 10], flesh, 1, held ? null : r.wa - tapA * 1.5 + cheer, true);
      if (held) for (const [x0, y0, x1, a1, y1] of [[60, -110, 92, 0.03, -10], [-70, -110, 152, 3.52, -8]]) { const e = clamp((t - 0.12) / 0.5, 0, 1); beater(this, c, lerp(x0, x1, e), lerp(y0, y1, e * e) - Math.sin(e * Math.PI) * 40, a1 - (1 - e) * 7); }
      // the double stroke: a ring from its own skin, then one from the samurai
      if (this.state === "attack" && !quiet) {
        const sx = since(this, r), m = on(SX, 0), e1 = (t - 0.08) / 0.125, e2 = (t - 0.222) / 0.26, q = (e) => 1 - (1 - e) * (1 - e);
        if (e1 > 0 && e1 < 1) ring(this, c, m[0], m[1], 50 + q(e1) * 46, 0.8, 7 * (1 - e1), "#ffd9a0");
        if (e2 > 0 && e2 < 1) { const x = sx + 150, y = -78; burst(this, c, x, y, 46, 8, e2 * 1.2, ["#ff7a1e", "#fff2c4"]); ring(this, c, x, y, 38 + q(e2) * 50, 0.8, 9 * (1 - e2), "#ff5a2e"); if (e2 > 0.2) ring(this, c, x, y, 30 + q(e2 - 0.2) * 46, 0.8, 7 * (1 - e2), "#fff0c8"); }
      }
      c.restore();
    },
  });
}
