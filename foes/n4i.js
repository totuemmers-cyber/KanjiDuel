/* Kanji Duel — more N4 enemies: Hikyaku, Soba. The place: a bridge in the midnight rain. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way
     run: 1 = the legs run on the spot · len: from the hand to the letter box · two: both hands on the pole · fa, ba: tilt of the feet · gape: open box */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const to = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const reach = (s, x, y, max) => { const k = Math.min(1, max / (Math.hypot(x - s[0], y - s[1]) || 1)); return [s[0] + (x - s[0]) * k, s[1] + (y - s[1]) * k]; };
  const fade = (f, c, a, draw) => { if (f.mode !== "ink" || a <= 0.02) return; c.globalAlpha = f.alpha * Math.min(1, a); draw(); c.globalAlpha = f.alpha; };
  /* a drop of water flying along a */
  const drop = (f, c, x, y, a, s, col) => f.at(c, x, y, a, () => f.flat(c, [[-s * 2.2, 0], [0, -s * 1.1, s, 0], [0, s * 1.1, -s * 2.2, 0]], col));
  /* a splash: drops thrown up in a fan from x,y; e is its age 0-1 */
  const splash = (f, c, x, y, e, n, wide, high, lean = 0) => fade(f, c, (1 - e) * 1.6, () => {
    for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 - 1, v = 0.6 + ((i * 37) % 10) / 22, px = x + q * wide * 0.3 + (q * wide * 0.8 + lean) * v * e, py = y - high * v * (1 - q * q * 0.55) * Math.sin(Math.min(1, e * 1.08) * Math.PI * 0.86); drop(f, c, px, Math.min(py, -2), Math.atan2(-(1 - e * 1.9) * high, q * wide + lean), 3.4 * (1 - e * 0.45), i % 3 ? "#d4ecff" : "#6fb4ff"); }
  });

  /* ===== Hikyaku: the express runner; stands still for nobody ===== */
  const letter = (f, c, x, y, a, k = 1, flap = 0) => f.at(c, x, y, a, () => {
    c.scale(k, k * (1 - flap * 0.5));
    f.shape(c, [[-10, -6.5], [10, -6.5], [10, 6.5], [-10, 6.5]], "#fdf8ec", 3); f.flat(c, [[-9, 2.4], [9, 2.4], [9, 5.6], [-9, 5.6]], "#cfc8dc");
    f.line(c, [[-6, -2.6], [2, -2.6]], "#3b3558", 1.6); f.line(c, [[-6, 0.8], [-1, 0.8]], "#3b3558", 1.6); f.flat(c, [[4.4, -4], [8, -4], [8, 0.6], [4.4, 0.6]], "#e2382f");
  });
  /* pole with the letter box: the hand at 0,0, the box at len; open: how far the lid stands up */
  const pole = (f, c, x, y, a, len, open, ring) => {
    const back = Math.cos(a) < 0 ? -1 : 1, wood = "#c98a45";
    f.at(c, x, y, a, () => {
      f.shape(c, [[-26, -2.8], [len + 24, -2.8], [len + 24, 2.8], [-26, 2.8]], wood, 3.6);
      f.line(c, [[-24, back * 1.3], [len, back * 1.3]], "#7d4a22", 2); for (const q of [-14, len * 0.42]) f.line(c, [[q, -2.6], [q, 2.6]], "#7d4a22", 1.6);
      c.translate(len, 0); c.scale(1, back);
      // letters look out where the lid stands up
      if (open > 0.05) { for (const [q, h] of [[-9, 0.9], [0, 1.2], [9, 0.8]]) f.shape(c, [[q - 6, -8], [q - 5 - open * 3, -12 - 11 * h * open], [q + 5 - open * 3, -14 - 11 * h * open], [q + 6, -8]], "#fdf8ec", 2.8); }
      f.at(c, -19, -11, -open * 0.75, () => { f.shape(c, [[-2, -6], [40, -6], [41, 1], [-2, 1]], f.cel(0, -6, 0, 1, "#f2c078", "#a8682e", 0.6), 3.6); });
      f.shape(c, [[-18, -11], [18, -11], [18, 15], [-18, 15]], f.cel(-18, 0, 18, 0, "#a8682e", "#e0a254", 0.3), 4);
      for (const q of [-18, 13]) f.flat(c, [[q + 1.4, -9.4], [q + 4.4, -9.4], [q + 4.4, 13.4], [q + 1.4, 13.4]], "#2c4596");
      f.shape(c, [[-9, -8], [9, -8], [9, 12.4], [-9, 12.4]], "#fdf8ec", 2.4);                    // 文: letters
      f.line(c, [[0, -6], [0, -3]], "#d8302a", 2.2); f.line(c, [[-6.4, -2.4], [6.4, -2.4]], "#d8302a", 2.2); f.line(c, [[4, -2], [1, 6, -6, 9.6]], "#d8302a", 2.2); f.line(c, [[-4, -2], [-1, 6, 6, 9.6]], "#d8302a", 2.2);
    });
    // the bell: always hangs straight down
    const bx = x + Math.cos(a) * (len - 28), by = y + Math.sin(a) * (len - 28);
    f.at(c, bx, by, ring, () => { f.line(c, [[0, 2], [0, 10]], "#e2382f", 2.4); f.ball(c, 0, 14, 5.6, "#ffcf4a", 3); f.line(c, [[-3.4, 15], [3.4, 15]], INK, 1.6); dot(f, c, 0, 17, 1.4, INK); dot(f, c, -1.8, 12, 1.3, "#fff6d0"); });
  };
  /* where a running foot is: p 0-1, lands in front, is pulled back along the ground, kicks up behind and swings through */
  const stride = (p, wide, high) => {
    p -= Math.floor(p);
    if (p < 0.42) { const e = p / 0.42, q = Math.max(0, (e - 0.55) / 0.45) * 0.7; return [lerp(wide, -wide, e), -Math.sin(q) * 14, q]; }
    const e = (p - 0.42) / 0.58, s = e * e * (3 - 2 * e);
    return [lerp(-wide, wide, s) - Math.sin(e * Math.PI) * (1 - e) * 14, -9 * (1 - e) - high * Math.sin(Math.PI * Math.pow(e, 0.8)), lerp(0.7, -0.1, e) + Math.sin(Math.min(1, e * 1.35) * Math.PI) * 0.75];
  };
  defineFoe({
    id: "hikyaku", level: "n4", temper: "quick", name: "飛脚", sub: "HIKYAKU · THE NIGHT COURIER", call: "HIM", size: 1.06,
    intro: "Edo to Kyoto in three days, on foot. He has an urgent letter for you and will not hand it over until you can read the address.",
    colors: { foe: "#3f8cff", deep: "#1b3a8c", glow: "#dcebff", slab: "#1d3478", under: "#c22f2a", name: "#fdf8ec" },
    palette: { robe: "#2c4596", trim: "#fdf8ec", skin: "#d08a55", helm: "#1b1428", crest: "#3f8cff", cloth: "#e2382f" },
    crest: [
      { fill: "#1b1428", d: "M15 52Q8 14 50 10 92 14 85 52L80 70H20Z" },
      { fill: "#c9a992", stroke: "#1b1428", "stroke-width": "3", d: "M24 34Q26 6 50 5 74 6 76 34Z" },
      { fill: "#1b1428", d: "M43 14Q38-4 46-12H55Q62-4 57 14 50 19 43 14Z" },
      { fill: "#d08a55", stroke: "#1b1428", "stroke-width": "3", d: "M25 38H75L77 60Q74 80 60 92L50 96 40 92Q26 80 23 60Z" },
      { fill: "#8d5638", d: "M50 38H74L75.500 60Q73 79 59 91L50 94.500Z", opacity: ".6" },
      { fill: "#fdf8ec", stroke: "#1b1428", "stroke-width": "3", d: "M17 28Q50 16 83 28L82 42Q50 31 18 42ZM48 26 24 6 34-4 54 20ZM52 26 78 8 88 18 60 30Z" },
      { fill: "#2f62c8", d: "M24 30a3 3 0 1 0 .1 0ZM36 27a3 3 0 1 0 .1 0ZM69 27.500a3 3 0 1 0 .1 0ZM78 31a3 3 0 1 0 .1 0ZM32 3 47 20 44 21 30 6ZM80 14 62 25 63 28 82 18Z" },
      { fill: "#fdf8ec", stroke: "#1b1428", "stroke-width": "3", d: "M53 17a8 8 0 1 0 .1 0Z" },
      { fill: "#1b1428", d: "M27 46 45 49 45 54 27 51ZM73 46 55 49 55 54 73 51Z" },
      { fill: "#fffaf0", stroke: "#1b1428", "stroke-width": "2", d: "M28 60Q36 49 45 59 38 67 28 60ZM72 60Q64 49 55 59 62 67 72 60Z" },
      { fill: "#1b1428", d: "M39 55a3.800 3.800 0 1 0 .1 0ZM61 55a3.800 3.800 0 1 0 .1 0ZM46 69 50 72 54 69 53 74H47ZM31 74Q50 80 69 74 66 90 50 90 34 90 31 74Z" },
      { fill: "#fffaf0", d: "M34.500 77Q50 82 65.500 77 63 84 50 84.500 37 84 34.500 77Z" },
    ],
    build: { leg: [35, 36], arm: [27, 27], spine: 46, neck: 20, chains: [[0.1, -12, 6, 8, 1.05], [0.06, -12, 5, 7.5, 0.8]], gap: 156, size: 1, hop: 10, drop: [-38, -4, -0.15] },
    poses: {
      idle:   more({ run: 1, len: 88, two: 0, fa: 0, ba: 0, gape: 0.25 }, -4, -66, 0.2, -0.1, 36, -95, 3.54, 24, 0, -28, -10, 20, -76),
      coil:   more({ run: 0, len: 84, two: 1, fa: 0, ba: 0.5, gape: 0.1 }, -22, -53, -0.12, 0.12, 12, -90, 3.86, 28, 0, -50, -7, 0, 0),
      dash:   more({ run: 1, len: 80, two: 1, fa: 0, ba: 0, gape: 0.1 }, 12, -56, 0.58, -0.4, 16, -70, 2.3, 50, -12, -52, -20, 0, 0),
      strike: more({ run: 0, len: 82, two: 1, fa: 0, ba: 0.75, gape: 1 }, 14, -53, 0.42, -0.25, 58, -82, -0.12, 56, 0, -52, -10, 0, 0),
      follow: more({ run: 0, len: 82, two: 1, fa: 0, ba: 0.8, gape: 1 }, 16, -53, 0.34, -0.2, 55, -96, -0.42, 56, 0, -52, -11, 0, 0),
      hit:    more({ run: 0, len: 88, two: 0, fa: -0.5, ba: 0, gape: 0.8 }, -16, -62, -0.4, -0.25, 22, -106, 3.85, 32, -10, -40, 0, -52, -116),
      win:    more({ run: 1, len: 88, two: 0, fa: 0, ba: 0, gape: 0.25 }, -4, -67, 0.02, -0.02, 32, -98, 3.5, 24, 0, -28, -10, 56, -124),
      fall:   more({ run: 0, len: 88, two: 0, fa: 0, ba: 0, gape: 0.6 }, 0, -62, 0.1, 0, 30, -80, 3.5, 24, -2, -10, 0, 30, -80),
    },
    draw(c, S) {
      const { B, P } = S, r = { ...S.r }, still = calm(), skin = P.skin, dim = hexTint(skin, -0.27), cut = tint(skin, -0.62), coat = P.robe, dark = hexTint(coat, -0.42), white = P.trim, grey = "#b4b2d2", red = P.cloth;
      const atk = this.state === "attack" ? this.t : -1, down = fallen(this, S.r), out = down > 0.5, hurt = this.state === "hit" || this.state === "defeat", won = this.state === "win", time = still ? 0 : this.clock;
      c.save();
      let head = 0;
      if (this.state === "defeat") {                 // the feet run off without him: he lands on his belly
        c.rotate(-r.tilt); c.translate(0, -r.lift);
        const e = down, L = { hx: -78, hy: -21, torso: 1.44, fx: -146, fy: -3, bx: -118, by: -48, wx: 20, wy: -8, ox: 4, oy: -7, fa: 1.35, ba: 2.5 };
        for (const k in L) r[k] = lerp(r[k], L[k], e); r.hy -= Math.sin(e * Math.PI) * 16; head = e;
      }
      // the run
      const p = still ? 0.18 : time * 2.1, n = stride(p, 25, 34), m = stride(p + 0.5, 25, 34), swing = Math.cos(p * Math.PI * 2), bob = r.run * (still ? 0 : Math.abs(Math.sin(p * Math.PI * 2 + 0.5)) * 5 - 2);
      const near = [lerp(r.fx, r.hx + n[0], r.run), lerp(r.fy, n[1], r.run), lerp(r.fa, n[2], r.run)], far = [lerp(r.bx, r.hx + m[0], r.run), lerp(r.by, m[1], r.run), lerp(r.ba, m[2], r.run)];
      r.hy -= bob; r.wy -= bob * 0.8;
      if (!won) { r.ox += r.run * swing * 17; r.oy -= r.run * swing * 9; } else { r.ox += swing * 5; }
      const spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x];
      const ax = Math.cos(r.wa), ay = Math.sin(r.wa), held = this.holds();

      if (atk > 0.1 && atk < 0.5 && !still) {
        // the box is swung low through the puddles and up under the chin
        if (atk > 0.19 && atk < 0.42) {
          const a1 = r.wa, a0 = lerp(2.5, a1, clamp((atk - 0.25) / 0.17, 0, 1)), O = [], I = [], G = [];
          for (let i = 0; i <= 18; i++) { const e = i / 18, a = lerp(a0, a1, e), w = 34 * Math.sin(0.15 + e * 2.3), put = (R) => [r.wx + Math.cos(a) * R, Math.min(-1, r.wy + Math.sin(a) * R * 0.92)]; O.push(put(r.len + 22)); I.push(put(r.len + 22 - w)); G.push(put(r.len + 22 - w * 0.4)); }
          this.flat(c, [...O, ...I.reverse()], "#4f9dff"); this.flat(c, [...O, ...G.reverse()], "#e8f5ff");
        }
        fade(this, c, 0.9 - (atk - 0.23) * 3, () => { for (const [x, y, l] of [[-26, -112, 60], [-40, -88, 84], [-34, -58, 70], [-52, -30, 60]]) this.flat(c, [[x, y - 1.8], [x - l, y], [x, y + 1.8]], y % 4 ? "#ffffff" : "#8fc4ff"); });
      }
      if (down < 0.5) { this.ribbon(c, S, 1, 6, 8, tint(red, -0.38), null); this.ribbon(c, S, 0, 7, 10, red, tint(red, -0.34)); }

      /* wide short sleeve with a white flash, bare sinewy forearm */
      const armTo = (sx, x, y, bend, top) => {
        const s = top ? skin : dim, k = top ? coat : dark, sh = spine(sx, B.spine - 8), h = reach(sh, x, y, B.arm[0] + B.arm[1] - 0.6), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend), g = Math.atan2(el[1] - sh[1], el[0] - sh[0]);
        this.limb(c, el, h, 7, 4.8, s, 1.24); this.limb(c, sh, el, 7, 6.6, s, 1.1);
        this.at(c, el[0], el[1], Math.atan2(h[1] - el[1], h[0] - el[0]), () => this.line(c, [[4, 2], [12, 4.6, 19, 1]], cut, 1.5));
        this.at(c, sh[0], sh[1], g, () => {
          const l = B.arm[0] * 0.74;
          this.shape(c, [[-1, -9], [l, -10.5], [l + 2, 0], [l, 12.5], [-1, 9.4], [-10, 8, -10, 0], [-10, -8, -1, -9]], top ? this.cel(0, -10, 0, 12, coat, dark, 0.62) : k, 3.8);
          this.flat(c, [[l - 7, -8.8], [l - 1.6, -8.8], [l, 0], [l - 1.6, 10.6], [l - 7, 9.8], [l - 4.6, 5], [l - 9, 1], [l - 4.6, -4]], top ? white : grey);
        });
        return { sh, el, h, a: Math.atan2(h[1] - el[1], h[0] - el[0]) };
      };
      const two = [r.wx - ax * 17, r.wy - ay * 17], farAt = to([r.ox, r.oy], two, r.two), fa = armTo(-10, farAt[0], farAt[1], won || hurt ? 1 : -1, false);
      if (won) letter(this, c, fa.h[0] + 7, fa.h[1] - 10, -0.5 + swing * 0.25, 1.15);
      this.ball(c, fa.h[0], fa.h[1], 5.8, dim, 3.6);

      /* leg: bare thigh, a calf like a radish, wrapped shin, straw sandal */
      const leg = (F, side) => {
        const lit = side > 0, s = lit ? skin : dim, wrap = lit ? white : grey, hip = [r.hx + side * 5 * Math.cos(r.torso * down), r.hy + 1], an = [F[0], F[1] - 10], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], -1), L = Math.hypot(an[0] - kn[0], an[1] - kn[1]);
        const bare = lit && down > 0.35;
        this.at(c, an[0], an[1], F[2], () => {
          this.shape(c, [[-5, -5], [-10, 1, -9, 7], [16, 7], [18, 2, 10, 0], [5, -2, 5, -5]], s, 3.6);
          for (const x of [10, 13.4]) this.line(c, [[x, 3], [x + 0.8, 6]], cut, 1.4);
          if (!bare) { this.shape(c, [[-10, 6.6], [18, 6.6], [18.6, 10], [-10, 10]], lit ? "#e8c56a" : "#a3823e", 2.8); this.line(c, [[-8, 4], [0, -1, 8, 6]], lit ? "#e8c56a" : "#a3823e", 2.6); this.line(c, [[8, 0], [9, 6]], lit ? "#e8c56a" : "#a3823e", 2.6); }
        });
        this.limb(c, hip, kn, 11, 7.6, s, 1.12);
        this.at(c, kn[0], kn[1], Math.atan2(an[1] - kn[1], an[0] - kn[0]), () => {
          this.shape(c, [[0, -7.4], [L * 0.5, -8.4, L, -4.6], [L, 4.6], [L * 0.76, 6, L * 0.64, 10], [L * 0.36, 22, 0, 7.6], [-8, 5, -8, 0], [-8, -6, 0, -7.4]], this.cel(0, -8, 0, 14, s, lit ? dim : tint(dim, -0.3), 0.52));
          this.line(c, [[L * 0.14, 5], [L * 0.34, 10, L * 0.54, 7]], cut, 1.6); this.line(c, [[-4, -3], [0, -5, 4, -3]], cut, 1.6);
          this.shape(c, [[L * 0.6, -7.4], [L * 0.62, 11], [L * 0.76, 6.6, L - 1, 5.6], [L - 1, -5.4]], wrap, 3);
          this.line(c, [[L * 0.64, 7], [L * 0.8, -6]], "#5a6cae", 1.8); this.line(c, [[L * 0.64, -6], [L * 0.8, 5]], "#5a6cae", 1.8); this.line(c, [[L * 0.84, 5], [L - 1, -4]], "#5a6cae", 1.8);
        });
      };
      leg(far, -1);
      this.at(c, r.hx, r.hy, r.torso * 0.7, () => {                                                  // seat and loincloth
        this.shape(c, [[-13, -8], [-16, 4, -8, 9], [6, 10], [14, 4, 13, -8]], this.cel(-14, 0, 13, 0, tint(red, -0.42), red, 0.45), 3.6);
      });
      leg(near, 1);
      if (down < 0.7) this.at(c, r.hx + 9, r.hy - 2, r.torso * 0.3 + (still ? 0 : Math.sin(p * Math.PI * 4) * 0.12) - (atk > 0 ? 0.3 : 0), () => { this.shape(c, [[-6, 0], [7, 0], [9, 25], [2, 28], [-6, 24]], this.cel(-6, 0, 9, 0, tint(red, -0.4), red, 0.36), 3.4); });

      this.at(c, r.hx, r.hy, r.torso, () => {
        const fly = (still ? 0 : Math.sin(p * Math.PI * 4 + 1) * 2.4) + (atk > 0.1 && atk < 0.6 ? 5 : 0), b = lerp(-30 - fly, -26, down), by = lerp(10 - fly, 8, down);
        // chest
        this.shape(c, [[2, -4], [-2, -44], [17, -42], [20, -28, 13, -4]], this.cel(0, 0, 18, 0, dim, skin, 0.4), 3.4);
        this.line(c, [[7, -32], [12, -28, 17.4, -32]], cut, 1.8); this.line(c, [[12, -26], [11, -9]], cut, 1.6); for (const y of [-21, -15]) this.line(c, [[8, y], [15.4, y - 0.6]], cut, 1.5);
        // short coat, open in front, its tail flying
        this.shape(c, [[11, -46], [17, -44], [20, -30, 16, -14], [17, 3], [12, 4], [12, -14], [15, -28, 11, -46]], dark, 3.2);
        this.shape(c, [[-12, -48], [5, -48], [5, -30, 6, -8], [8, 9], [-6, 13, b * 0.7, by + 5], [b, by], [-21, -8, -18, -26], [-22, -40, -12, -48]], this.cel(-24, 0, 8, 0, dark, coat, 0.36));
        // the bold wave along the hem
        this.flat(c, [[7.6, 7.6], [-6, 11, b * 0.7, by + 3.4], [b + 1.6, by - 0.6], [b + 6, by - 9], [b + 8, by - 13, b + 12, by - 10], [-15, -11, -11, -4], [-8, -13, -2, -11], [-3, -6, 0, -1], [3, -9, 6.2, -8]], white);
        this.line(c, [[b + 8, by - 3], [b + 13, by - 6, b + 15, by + 1]], coat, 2); this.line(c, [[-6, 2], [-3, -4, 0, 5]], coat, 2);
        this.line(c, [[4, -46], [4, -28, 5.6, -8], [7, 8]], white, 4.4); this.line(c, [[1.2, -46], [1.2, -28, 3, -12]], INK, 1.5);
        // sash over it, knotted
        this.shape(c, [[-19, -11], [0, -8, 15, -11], [15, -3], [0, 0, -20, -3]], this.cel(-19, 0, 15, 0, tint(red, -0.42), red, 0.4), 3.6);
        this.shape(c, [[-18, -13], [-27, -14], [-26, -3], [-17, -3]], red, 3);
        // 飛 on the back would never fit: a ringed flash does
        this.ball(c, -8, -30, 8, white, 2.8); this.flat(c, [[-4.6, -36], [-12.6, -29], [-8.4, -29], [-11.4, -23.6], [-3.4, -31], [-7.6, -31]], red);
      });

      // head
      const nk = spine(1, B.spine - 3), hp = [spine(2, B.spine + B.neck)[0] + Math.sin(r.head) * 8 + 3, spine(2, B.spine + B.neck)[1]];
      if (held) pole(this, c, r.wx, r.wy, r.wa, r.len, r.gape, (still ? 0 : Math.sin(time * 13) * 0.3 * (0.4 + r.run)) + (atk > 0.15 && atk < 0.5 ? 0.9 : 0));
      this.limb(c, nk, [hp[0] + 1, hp[1] + 6], 7.6, 7, dim, 1);
      this.at(c, hp[0], hp[1] - head * 3, lerp(r.torso * 0.25 + r.head, 0.5, head), () => {
        const hair = "#1b1428", roar = atk > 0.08 && atk < 0.55, blink = !still && this.state === "idle" && (time * 0.31) % 1 > 0.96;
        this.shape(c, [[-14, -10], [-15, -25, 2, -25], [16, -24, 16, -9]], this.cel(-14, 0, 16, 0, "#8d7f92", "#c9a992", 0.4), 3.6);                          // shaven crown
        this.shape(c, [[-18, -15], [-23, -31, -10, -35], [2, -39, 9, -34], [8, -28, -1, -29], [-9, -30, -10, -18]], hair, 3.2); this.line(c, [[-17, -29], [-11, -26]], white, 2.8);   // topknot folded forward
        this.shape(c, [[3, -13], [-10, -20, -17, -12], [-22, 0, -14, 10], [-8, 12], [-5, 2], [2, -3]], hair, 3.6); this.line(c, [[-14, -8], [-16, 0, -11, 6]], "#4a3f6c", 1.8);
        this.shape(c, [[-7, -9], [2, -14, 16, -11], [17.4, -5], [17, 5], [16.6, 15, 10, 21], [5, 22.6, -1, 17], [-8, 8, -7, -9]], this.cel(-8, 0, 17, 0, dim, skin, 0.34));
        this.flat(c, [[-8, -8], [-3, -9], [-3, 2], [-6, 5]], hair);
        this.shape(c, [[-8, -2], [-15, -5, -14, 2], [-12, 8, -7, 5]], dim, 2.8);
        this.line(c, [[-1, 8], [3, 11, 2, 15]], cut, 1.8);                                                       // hollow cheek
        // towel round the brow, knotted in front
        this.shape(c, [[-18, -14], [-2, -20, 17, -15], [18.6, -8], [0, -12.4, -18, -6]], this.cel(-18, 0, 18, 0, grey, white, 0.3), 3.4);
        for (const [x, y] of [[-12, -11.6], [-4, -13.8], [4, -14]]) dot(this, c, x, y, 1.7, "#2f62c8");
        this.shape(c, [[12, -14], [4, -27, 8, -32], [17, -27, 17, -14]], white, 3.2); this.shape(c, [[16, -14], [22, -29, 30, -27], [31, -18, 19, -9]], white, 3.2); this.line(c, [[9, -28], [13, -17]], "#2f62c8", 2); this.line(c, [[27, -24], [19, -14]], "#2f62c8", 2);
        this.ball(c, 15.4, -12, 4.6, white, 3);
        // face
        const up = roar ? 0 : won ? -2.4 : -1;
        this.flat(c, roar ? [[-5, -8], [7, -2.6], [6, 0.6], [-5, -4]] : [[-4, -5 + up], [1, -9.4 + up, 7, -5 + up], [6, -2 + up], [1, -5.6 + up, -4, -2 + up]], hair); this.flat(c, roar ? [[18, -7], [11, -2.6], [11.6, 0.6], [17.6, -3.6]] : [[17.8, -6 + up], [14.4, -8.6 + up, 11, -5 + up], [11.4, -2 + up], [14, -5 + up, 17.6, -3 + up]], hair);
        if (hurt) { this.line(c, [[-3, -1], [3.6, 2], [-3, 5]], INK, 2.3); this.line(c, [[17, -1], [12, 2], [17, 4.6]], INK, 2.3); }
        else if (won) { this.line(c, [[-3, 3], [1.6, -2.4, 6, 2.6]], INK, 2.4); this.line(c, [[11.4, 2.6], [14.4, -2, 17, 2]], INK, 2.3); }
        else if (blink) { this.line(c, [[-3, 1.6], [5.6, 2]], INK, 2.2); this.line(c, [[11.6, 2], [17, 1.6]], INK, 2.2); }
        else {
          this.flat(c, [[-3.4, 1], [1, -5, 6.2, 0.6], [4, 5.4, -2.4, 4.6]], "#fffaf0"); this.flat(c, [[17.4, 0.4], [14.4, -4.6, 11.4, 0.8], [12.6, 5, 16.8, 4]], "#fffaf0");
          dot(this, c, 3, 1, 2.1, INK); dot(this, c, 14.6, 0.9, 1.8, INK); this.line(c, [[-4, 1], [1, -5, 6.6, 0.8]], INK, 1.9); this.line(c, [[11, 0.8], [14.4, -4.8, 17.6, 0.2]], INK, 1.8);
        }
        this.shape(c, [[8.4, 0], [15, 6, 13.6, 8.6], [10, 10, 7, 8]], this.cel(7, 0, 14, 0, skin, tint(skin, 0.2), 0.5), 2);
        if (roar || hurt) { this.flat(c, [[1, 12], [8, 9.6, 15.6, 11.4], [14, 19, 8.6, 19.4], [2, 19, 1, 12]], "#5a0d14"); this.flat(c, [[2.4, 12.2], [8, 10.6, 14.6, 11.8], [13.6, 14], [8, 12.8, 3.4, 14.2]], "#fffaf0"); if (hurt) this.shape(c, [[5, 16], [9, 15, 12.4, 16], [14, 23, 10, 24], [6, 24, 5, 16]], "#e8606a", 2); }
        else {                                                                                              // a grin with the breath whistling through it
          this.flat(c, [[-1, 10.4], [8, 13.4, 16.6, 10], [15.4, 18, 8.4, 18.6], [1, 18, -1, 10.4]], "#5a0d14"); this.flat(c, [[0.4, 11.4], [8, 14.4, 15.8, 11.2], [15, 14.6], [8, 16.6, 1.6, 14.4]], "#fffaf0"); for (const x of [4.4, 8, 11.6]) this.line(c, [[x, 13], [x, 15.6]], "#a08f88", 1); this.line(c, [[-2.6, 9], [-1.4, 11, -2.4, 12.6]], cut, 1.7);
        }
        // sweat
        if (!still && this.mode === "ink" && down < 0.2) for (let i = 0; i < 3; i++) { const e = (time * 1.3 + i * 0.34) % 1; fade(this, c, (1 - e) * 1.4, () => drop(this, c, -20 - e * 20, -14 + i * 7 - Math.sin(e * 2.4) * 12, Math.PI + 0.5 - e * 1.6, 2.4, "#a9d6ff")); }
      });
      const na = armTo(lerp(4, 0, down), r.wx, r.wy, 1, true);
      this.at(c, na.h[0], na.h[1], held ? r.wa : na.a, () => { this.ball(c, 0, 0, 6.4, skin, 3.6); for (const x of [-2.8, 0.4, 3.4]) this.line(c, [[x, 0], [x + 0.3, 5]], cut, 1.5); });

      // letters get lost on the way
      if (held && !still) {
        const bx = r.wx + ax * r.len, by = r.wy + ay * r.len;
        if (r.run > 0.6 && atk < 0) for (let i = 0; i < 3; i++) { const e = (time * 0.42 + i / 3) % 1; if (this.mode === "ink") { c.globalAlpha = this.alpha * Math.min(1, Math.sin(e * Math.PI) * 2.4); letter(this, c, bx - 12 - e * 58, by - 20 - Math.sin(e * 4.4) * 16 + e * 34, time * 0.9 + i * 2 + Math.sin(e * 9) * 0.6, 0.72, 0.5 + 0.5 * Math.sin(e * 14)); c.globalAlpha = this.alpha; } }
        if (r.run > 0.6 && atk < 0) for (const q of [p, p + 0.5]) { const e = ((q % 1) + 1) % 1 / 0.5; if (e < 1) splash(this, c, r.hx + 25 - e * 30, -2, e, 6, 26, 17, -8); }
        if (atk > 0.21 && atk < 0.62) {
          const e = (atk - 0.21) / 0.41, x = 142, y = -96;
          if (e < 0.32) this.at(c, x + 6, y, 0.2, () => { const q = 26 + e * 60, pts = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, l = i % 2 ? q * 0.42 : q * (i % 4 ? 0.8 : 1.15); pts.push([Math.cos(a) * l, Math.sin(a) * l]); } fade(this, c, 1.6 - e * 4, () => { this.flat(c, pts, "#8fc4ff"); this.flat(c, pts.map(([a, b]) => [a * 0.62, b * 0.62]), "#ffffff"); }); });
          splash(this, c, 104, -3, e, 16, 74, 128, 26);
          if (this.mode === "ink") for (let i = 0; i < 6; i++) { const a = -2.7 + i * 0.42, v = 62 + (i * 31) % 34; c.globalAlpha = this.alpha * Math.min(1, (1 - e) * 2); letter(this, c, x - 6 + Math.cos(a) * v * Math.sqrt(e) * 1.3, y - 12 + Math.sin(a) * v * Math.sqrt(e) + e * e * 70, i * 1.3 + e * 5, 0.85, Math.abs(Math.sin(e * 7 + i))); }
          c.globalAlpha = this.alpha;
        }
      }
      if (this.state === "defeat") {
        const e = clamp((this.t - 0.35) / 0.55, 0, 1), k = e * e;
        // the sandal, and the post
        this.at(c, lerp(-20, -158, e), lerp(-20, -5, k) - Math.sin(e * Math.PI) * 60, Math.PI * (1 - e) * 3 - 0.12, () => { if (e <= 0) return; this.shape(c, [[-13, -2], [14, -2], [15, 2], [-13, 2]], "#e8c56a", 3); this.line(c, [[-5, -3], [2, -9, 9, -3]], "#e2382f", 2.6); });
        [[-60, -31, 0.2, 1.05], [-94, -4, -0.1, 0.95], [-40, -37, -0.35, 1], [-22, -52, 0.25, 0.9], [-122, -5, 0.15, 0.9]].forEach(([x, y, a, s], i) => { const g = clamp((this.t - 0.3 - i * 0.05) / 0.55, 0, 1); if (g > 0) letter(this, c, x + (1 - g) * (30 - i * 12) + Math.sin(g * 9 + i) * 9 * (1 - g), lerp(-150, y, g), a + (1 - g) * 3, s); });
        if (!still && down > 0.9) { splash(this, c, -20, -3, clamp((this.t - 0.86) / 0.5, 0, 1), 14, 90, 46);
          const b = (this.clock * 0.8) % 1; fade(this, c, Math.sin(b * Math.PI) * 0.8, () => { dot(this, c, 14 + b * 16, -10 - b * 9, 3 + b * 4, "#e6f1ff"); dot(this, c, 20 + b * 20, -13 - b * 14, 2 + b * 2.4, "#e6f1ff"); }); }
      }
      c.restore();
    },
    weapon(c, x, y, a) { pole(this, c, x, y, a, 88, 0.75, clamp(this.t / 0.6, 0, 1) * 1.35); },
  });

  /* ===== Soba: the noodle stall that nobody runs; its lamp was never lit by anyone ===== */
  /* a sheaf of noodles from a to d, bent by b and c2; amp: how much it wriggles */
  const noodles = (f, c, a, b, c2, d, n, amp, w = 3.1, phase = 0) => {
    const N = 16, P = [];
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; P.push([0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c2[k] + t * t * t * d[k])); }
    const lines = Array.from({ length: n }, (_, j) => P.map((p, i) => {
      const q = P[Math.min(N, i + 1)], o = P[Math.max(0, i - 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, t = i / N, k = (j - (n - 1) / 2) * w * (1 - 0.25 * Math.sin(t * Math.PI)) + Math.sin(t * 9 + j * 2.1 + phase) * amp * Math.sin(t * Math.PI);
      return [p[0] - (q[1] - o[1]) / l * k, p[1] + (q[0] - o[0]) / l * k]; }));
    const run = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; for (const l of lines) { c.beginPath(); c.moveTo(l[0][0], l[0][1]); for (let i = 1; i < N; i++) c.quadraticCurveTo(l[i][0], l[i][1], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); c.lineTo(l[N][0], l[N][1]); c.stroke(); } };
    if (f.mode === "ink") { run(INK, w + 5.4); run("#c9a06a", w + 1); c.save(); c.translate(0, -0.5); run("#f7e3b4", w - 0.7); c.restore(); } else run(f.mode === "rim" ? "#ffd48a" : "#ffffff", w + 5.4);
  };
  /* lacquered chopsticks as long as spears: hand at 0,0; open: angle between them */
  const sticks = (f, c, x, y, a, open) => f.at(c, x, y, a, () => {
    for (const s of [-1, 1]) f.at(c, -14, s * 2.6, s * open * 0.5, () => {
      f.shape(c, [[-14, -3.4], [30, -3.2], [80, -1.4], [80, 1.4], [30, 3.2], [-14, 3.4]], s < 0 ? "#a8281f" : "#e03a2c", 3.4);
      f.flat(c, [[-12.6, -2], [-4, -2], [-4, 2], [-12.6, 2]], "#ffcf4a"); f.flat(c, [[2, -2], [5, -2], [5, 2], [2, 2]], "#ffcf4a"); f.flat(c, [[58, -1.6], [79, -0.9], [79, 0.9], [58, 1.6]], "#33202a");
    });
  });
  const bowl = (f, c, x, y, a, k, full) => f.at(c, x, y, a, () => {
    c.scale(k, k);
    if (full) { f.shape(c, [[-15, -7], [-12, -15, -3, -13], [6, -18, 15, -7]], "#f7e3b4", 3.2); f.line(c, [[-10, -9], [-4, -13, 2, -9]], "#c9a06a", 1.6); f.line(c, [[0, -11], [7, -14, 11, -9]], "#c9a06a", 1.6); f.ball(c, 5, -11, 4.6, "#fff6ee", 2.4); f.line(c, [[3.4, -11], [5, -13.6, 6.6, -11], [6, -8.8, 4.6, -10]], "#ff6f91", 1.5); for (const [u, v] of [[-8, -12], [-4, -14], [-10, -9]]) f.line(c, [[u, v], [u + 3, v - 1]], "#58a83c", 2.6); }
    f.shape(c, [[-7, 9], [7, 9], [8, 13], [-8, 13]], "#7d90c4", 3);
    f.shape(c, [[-19, -7], [-17, 9, -6, 10.5], [6, 10.5], [17, 9, 19, -7]], f.cel(-17, 0, 19, 0, "#a9b6dc", "#fdfaf2", 0.36), 3.8);
    f.line(c, [[-17, -1], [0, 3, 17.4, -1]], "#2f55b4", 3); f.line(c, [[-12, 5], [0, 7.6, 12, 5]], "#2f55b4", 1.8);
  });
  const steam = (f, c, x, y, k = 1, off = 0) => { if (f.mode !== "ink" || calm()) return; for (let i = 0; i < 4; i++) { const e = (f.clock * 0.42 + i * 0.25 + off) % 1; fade(f, c, Math.sin(e * Math.PI) * 0.62, () => dot(f, c, x + Math.sin(e * 5 + i * 2) * 6 * k - e * 12, y - e * 50 * k, (4 + e * 9) * k, "#f3ecf4")); } };
  const planks = (f, c, x0, x1, ys, col) => { for (const y of ys) f.line(c, [[x0, y], [x1, y + 0.6]], col, 1.8); };
  defineFoe({
    id: "soba", level: "n4", temper: "heavy", name: "蕎麦", sub: "SOBA · THE HAUNTED NOODLE CART", call: "IT", size: 1,
    intro: "No cook, no customers, and a lamp that nobody ever lit. The curtain reads 二八. Work out the price and it lets you eat. Otherwise, it eats.",
    colors: { foe: "#ff9a3d", deep: "#7a3a14", glow: "#ffe6b8", slab: "#5e2d14", under: "#2b3f8c", name: "#fff3dc" },
    palette: { robe: "#8a5030", trim: "#ffcf4a", skin: "#f7e3b4", helm: "#5b4a5c", crest: "#ff9a3d", cloth: "#2f4596" },
    crest: [
      { fill: "#5a3222", stroke: "#140d1c", "stroke-width": "4", d: "M14 20H86V72L50 98 14 72Z" },
      { fill: "#1a0f1c", d: "M20 24H80V62H20Z" },
      { fill: "#ff9a3d", d: "M21 44Q34 34 47 52 38 64 27 58 22 52 21 44ZM79 44Q66 34 53 52 62 64 73 58 78 52 79 44Z" },
      { fill: "#ffe98a", d: "M27 47Q35 42 42 53 36 59 30 55ZM73 47Q65 42 58 53 64 59 70 55Z" },
      { fill: "#1a0f1c", d: "M35 46 39 52 36 57 33 52ZM65 46 61 52 64 57 67 52Z" },
      { fill: "#2f4596", stroke: "#140d1c", "stroke-width": "3", d: "M17 16H49V46L33 38 17 34ZM51 16H83V34L67 38 51 46Z" },
      { fill: "#fdf8ec", d: "M26 19H40V23H26ZM23 28H43V32.500H23ZM61 19 65 20Q64 30 57 35L54 32Q60 27 61 19ZM69 19 73 18Q74 26 80 30L77 34Q70 29 69 19Z" },
      { fill: "#6e5a6c", stroke: "#140d1c", "stroke-width": "4", d: "M-6 18Q22 10 38-18H62Q78 10 106 18L102 26Q50 14-2 26Z" },
      { fill: "#a08a98", d: "M36-9H64L68-3H32ZM25 5H75L82 10H18Z" },
      { fill: "#d99a58", stroke: "#140d1c", "stroke-width": "3.500", d: "M8 62H92V70H8Z" },
      { fill: "#5a0d14", d: "M20 72H80L50 94Z" },
      { fill: "#ffe2a8", stroke: "#140d1c", "stroke-width": "2", d: "M25 71H31L29 82ZM36 71H42L40 86ZM47 71H53L50 88ZM58 71H64L60 86ZM69 71H75L71 82Z" },
    ],
    build: { leg: [19, 20], arm: [30, 30], spine: 100, neck: 10, chains: [], gap: 168, size: 1, hop: 26, drop: [2, -8, 0] },
    /* hx, hy: middle of the floor · w: end of the front noodle arm (chopsticks) · o: end of the back one (bowl), oa: its tilt · open: the chopsticks · lit: the lamp */
    poses: {
      idle:   more({ jaw: 0.12, lit: 0, oa: 0, open: 0.24 }, -6, -34, 0.02, 0, 92, -52, -0.95, 24, 0, -34, 0, -97, -100),
      coil:   more({ jaw: 0.9, lit: 1, oa: -0.35, open: 0.5 }, -22, -30, -0.2, 0, 62, -34, -0.5, 24, 0, -44, 0, -96, -150),
      dash:   more({ jaw: 1, lit: 1, oa: 0.8, open: 0.55 }, -2, -40, 0.08, 0, 88, -70, -0.4, 30, -10, -36, -12, -30, -206),
      strike: more({ jaw: 1, lit: 1, oa: 2.75, open: 0.4 }, 0, -32, 0.17, 0, 124, -76, 0, 34, 0, -42, 0, 180, -144),
      follow: more({ jaw: 0.8, lit: 1, oa: 3.05, open: 0.3 }, 2, -30, 0.2, 0, 124, -68, 0.08, 34, 0, -42, 0, 188, -130),
      hit:    more({ jaw: 0.75, lit: 0.25, oa: -0.7, open: 0.7 }, -16, -36, -0.2, 0, 76, -122, -1.5, 30, -8, -42, 0, -98, -128),
      win:    more({ jaw: 0.5, lit: 1, oa: 0.1, open: 0.36 }, -6, -36, -0.04, 0, 88, -84, -1.15, 26, 0, -36, 0, -100, -128),
      fall:   more({ jaw: 0.6, lit: 0, oa: 0, open: 0.3 }, 0, -34, 0, 0, 80, -60, -0.8, 24, 0, -34, 0, -80, -60),
    },
    draw(c, S) {
      const { r, B, P } = S, still = calm(), time = still ? 0 : this.clock, atk = this.state === "attack" ? this.t : -1, gone = this.state === "defeat", hurt = gone || this.state === "hit", won = this.state === "win", wood = P.robe, dark = "#5a3222", deep = "#3c2020", pale = "#d99a58", ink = "#2c1618";
      c.save();
      if (gone) { c.rotate(-r.tilt); c.translate(0, -r.lift); }
      const T = gone ? Math.max(0, this.t - 0.26) : 0, rattle = still ? 0 : (this.state === "idle" ? Math.max(0, Math.sin(time * 1.7) - 0.75) * 4 : atk > 0 && atk < 0.2 ? 1 : 0) * Math.sin(time * 40);
      const W0 = (x, y) => [r.hx + Math.cos(r.torso) * x - Math.sin(r.torso) * y, r.hy + Math.sin(r.torso) * x + Math.cos(r.torso) * y];
      /* every part knows its place on the body and its place in the heap */
      const place = (x, y, a, heap, late) => {
        const p = W0(x, y), e = clamp((T - late) / 0.4, 0, 1), k = e * e, hop = T > late + 0.4 ? Math.sin(clamp((T - late - 0.4) / 0.14, 0, 1) * Math.PI) * 4 : 0;
        return [lerp(p[0], heap[0], e), lerp(p[1], heap[1], k) - Math.sin(e * Math.PI) * (heap[3] || 6) - hop, lerp(r.torso + a, heap[2], e)];
      };
      const part = (q, draw) => this.at(c, q[0], q[1], q[2], draw);
      const heaped = clamp(T / 0.45, 0, 1), blinkT = still ? 9 : time % 3.9, shut = this.state === "idle" && blinkT < 0.16;
      const lit = gone ? 0 : clamp(r.lit * (still ? 1 : 0.9 + 0.1 * Math.sin(time * 31)) + (this.state === "idle" && !still && (time * 0.23) % 1 > 0.93 ? 0.5 * Math.abs(Math.sin(time * 26)) : 0), 0, 1);
      const low = place(0, 0, 0, [-94, -7, -0.13], 0.02), top = place(0, -54, 0, [-8, -22, 0.42, 4], 0.05), roof = place(-2, -108, 0, [-86, -30, -0.14, 6], 0.0), lamp = place(71, -103 + rattle * 0.4, 0, [-20, -16, 1.42, 16], 0.0), pot = place(-62, -22, 0, [-158, -20, -1.25, 12], 0.04);

      if (lit > 0.05) for (const [R, al] of [[58, 0.2], [38, 0.3]]) fade(this, c, al * lit, () => dot(this, c, lamp[0], lamp[1] + 20, R, "#ffb04a"));
      // back noodle arm with the bowl; in the blow it comes over the roof like a scorpion's tail
      const s1 = W0(-44, -60), bw = gone ? [lerp(r.ox, 47, heaped), lerp(r.oy, -14, heaped * heaped) - Math.sin(heaped * Math.PI) * 30] : [r.ox, r.oy], ba = gone ? lerp(r.oa, 2.8, heaped) : r.oa + (this.state === "idle" ? Math.sin(time * 1.3) * 0.05 : 0);
      const over = clamp((r.ox + 60) / 220, 0, 1), wave = still ? 0 : Math.sin(time * 3) * 5;
      const whole = !gone || T <= 0;
      if (whole) noodles(this, c, s1, [lerp(-104, -150, over) + wave, lerp(-44, -170, over)], [lerp(-108, 60, over), lerp(-74, -262, over) + wave], [bw[0] + Math.sin(ba) * -12, bw[1] + Math.cos(ba) * 12], 4, 1.6, 3.1, time * 4);
      const carry = () => { bowl(this, c, bw[0], bw[1], ba, 1.12, whole && over < 0.8); if (whole && over < 0.5) { steam(this, c, bw[0], bw[1] - 16, 0.6, 0.1);
        // a loop of noodle round the foot of the bowl for a hand
        this.at(c, bw[0], bw[1], ba, () => noodles(this, c, [-9, 13], [-14, 20], [14, 21], [9, 12], 2, 0, 3)); } };
      if (whole) carry();

      // legs of crooked timber in straw sandals
      const leg = (sx, fx, fy, side) => {
        const lt = side > 0, col = lt ? wood : dark, hip = W0(sx, -4), sp = clamp(T / 0.35, 0, 1), F = [lerp(fx, side > 0 ? 6 : -140, sp), lerp(fy, -13, sp)], h = [lerp(hip[0], side > 0 ? 0 : -100, sp), lerp(hip[1], -9, sp)], an = [F[0] - sp * 4 * side, F[1] - 9 + sp * 3], kn = joint(h[0], h[1], an[0], an[1], B.leg[0], B.leg[1], side > 0 ? -1 : 1);
        this.at(c, F[0], F[1], sp * (side > 0 ? -1.3 : 1.2), () => {
          this.shape(c, [[-10, -11], [-13, -4], [15, -4], [15, -10, 5, -12]], this.cel(0, -12, 0, -3, col, tint(col, -0.4), 0.55), 3.6);
          this.shape(c, [[-15, -4.4], [19, -4.4], [19.6, 0], [-15, 0]], lt ? "#e8c56a" : "#a3823e", 3); this.line(c, [[-8, -5], [2, -13, 11, -5]], "#e03a2c", 3); this.line(c, [[11, -5], [12, -9]], "#e03a2c", 2.6);
        });
        this.limb(c, h, kn, 8.4, 7.4, col, 1.02); this.limb(c, kn, an, 8, 6, col, 1.02); this.ball(c, kn[0], kn[1], 8, col, 3.4);
        this.line(c, [[kn[0] - 3.6, kn[1]], [kn[0], kn[1] - 4, kn[0] + 3.4, kn[1]], [kn[0], kn[1] + 3, kn[0] - 1, kn[1]]], ink, 1.5);
      };
      leg(-24, r.bx, r.by, -1); leg(24, r.fx, r.fy, 1);

      // shelf with the pot at the back
      part(pot, () => {
        if (!gone) { this.shape(c, [[-24, 0], [16, 0], [16, 6], [-24, 6]], wood, 3.4); this.shape(c, [[-18, 6], [-12, 6], [14, 20], [14, 26]], dark, 3.2); }
        this.shape(c, [[-20, -20], [-24, -2, -14, 0], [8, 0], [16, -2, 13, -20]], this.cel(-20, 0, 14, 0, "#4a4460", "#8b87a8", 0.5), 3.8);
        this.line(c, [[-10, -4], [2, -3]], "#ff9a3d", 2.4); this.line(c, [[-20, -13], [13, -13]], "#33304a", 2);
        const hop = gone ? 14 * heaped : rattle * 0.8; this.at(c, -3 - hop, -21 - Math.abs(hop) * (gone ? 0 : 1), hop * 0.03, () => { this.shape(c, [[-20, 0], [-16, -9, 0, -9], [17, -9, 19, 0]], this.cel(-18, 0, 18, 0, dark, pale, 0.45), 3.4); this.shape(c, [[-4, -8], [-4, -13], [4, -13], [4, -8]], wood, 3); });
      });
      if (!gone) steam(this, c, pot[0] - 6, pot[1] - 32, 1.05);

      const roofed = () => part(roof, () => {
        // the carrying pole through the ridge, like a hairpin
        this.shape(c, [[-62, -43], [66, -49], [66, -43], [-62, -37]], pale, 3.6); for (const x of [-54, 57]) this.shape(c, [[x - 4, x < 0 ? -45 : -50], [x + 3, x < 0 ? -45.4 : -50.4], [x + 3, x < 0 ? -35.4 : -41], [x - 4, x < 0 ? -35 : -40.6]], "#e03a2c", 3);
        this.shape(c, [[-54, 0], [48, 0], [46, -10], [-50, -10]], deep, 3.4);
        this.shape(c, [[-82, 4], [-46, -8, -20, -46], [22, -48], [44, -12, 80, -2], [78, 7], [40, -3, 0, -2], [-46, -1, -78, 12]], this.cel(-60, 0, 60, 0, "#4a3a4e", "#75606f", 0.34), 4.6);
        // shingles
        const row = [[-28, -34, 30, -36], [-42, -20, 41, -23], [-60, -7, 57, -11]];
        for (const [x0, y0, x1, y1] of row) this.line(c, [[x0, y0], [(x0 + x1) / 2, y0 + 5, x1, y1]], "#251a2c", 2.4);
        for (let k = 0; k < 4; k++) { const [n, a, b, u, v] = [[4, -20, 22, -46, -31], [6, -29, 31, -31, -17], [8, -44, 43, -17, -4], [10, -62, 60, -4, 1]][k]; for (let i = 1; i < n; i++) { const x = lerp(a, b, (i + (k % 2) * 0.35) / n), s = 1.13; this.line(c, [[x, u - (x > 0 ? 1.5 : 0)], [x * s, v - (x > 0 ? 2 : 0)]], "#251a2c", 1.7); } }
        for (const [x, y, w] of [[2, -41, 11], [16, -27, 11], [-6, -26, 10], [30, -13, 11], [6, -11, 12]]) this.flat(c, [[x, y], [x + w, y - 0.6], [x + w + 1, y + 4], [x, y + 4.6]], "#a08a98");
        this.shape(c, [[-25, -46], [-22, -54], [23, -56], [27, -48]], this.cel(-24, 0, 26, 0, "#5a4960", "#a08a98", 0.36), 3.8);
      });
      if (gone && T > 0.12) roofed();

      // upper box: a dark window with two eyes behind the curtain
      const upper = () => part(top, () => {
        this.shape(c, [[-38, 0], [-54, -4], [-54, -54], [-38, -54]], this.cel(-54, 0, -38, 0, deep, dark, 0.3)); planks(this, c, -52, -40, [-40, -26, -13], ink);
        this.shape(c, [[-40, 0], [48, 0], [48, -56], [-40, -56]], wood);
        this.flat(c, [[-40, 0], [-31, 0], [-31, -56], [-40, -56]], dark); this.line(c, [[42, -50], [42, -6]], tint(wood, 0.25), 2);
        this.shape(c, [[-31, -4], [39, -4], [39, -54], [-31, -54]], "#1a0f1c", 3);
        if (this.mode === "ink" && lit > 0.05) { c.globalAlpha = this.alpha * lit * 0.55; this.flat(c, [[-30, -5], [38, -5], [38, -30], [-30, -30]], "#8a3414"); c.globalAlpha = this.alpha; }
        const big = r.jaw > 0.7 && !hurt ? 1.1 : 1;
        for (const [x, y, k, s] of [[-13, -18, 1.1, 1], [26, -18, 0.92, -1]]) this.at(c, x, y + (won ? 3 : 0), 0, () => {
          c.scale(k * big, k * big);
          if (hurt) { this.line(c, [[-6.5, -7], [6.5, 6]], "#ff9a3d", 4.4); this.line(c, [[6.5, -7], [-6.5, 6]], "#ff9a3d", 4.4); return; }
          if (shut) { this.line(c, [[-10, 0], [0, 4, 10, 0]], "#ff9a3d", 3.4); return; }
          if (won) { this.line(c, [[-10, 5], [0, -12, 10, 5]], "#ff9a3d", 5.4); this.line(c, [[-9, 4], [0, -11, 9, 4]], "#ffe98a", 2.4); return; }
          this.flat(c, [[-12 * s, -9], [2 * s, -9, 11 * s, 1], [6 * s, 11, -3 * s, 10], [-12 * s, 7, -12 * s, -9]], "#ff8a2a"); this.flat(c, [[-9 * s, -5], [1 * s, -5, 7 * s, 2], [3 * s, 7.6, -3 * s, 7], [-9 * s, 5, -9 * s, -5]], "#ffe98a");
          this.flat(c, [[2, -4], [6, 1, 2.6, 7], [-1, 2, 2, -4]], "#1a0f1c");
        });
        // the curtain: 二八, two eights, sixteen coins a bowl
        const sw = (i) => (still ? 0 : Math.sin(time * 2.3 + i * 0.9) * 1.8) + (atk > 0.1 && atk < 0.6 ? -7 : 0) + (hurt ? 3 : 0);
        const cloth = P.cloth, night = tint(cloth, -0.42);
        [[-33, -16.5, 23], [-15.5, 3, 31], [4, 22, 30], [23, 41, 22]].forEach(([a, b, L], i) => { const s = sw(i), l = hurt ? L * 0.82 : L, li = l + (i < 2 ? -4 : 4), lj = l + (i < 2 ? 4 : -4);
          this.shape(c, [[a, -52], [b, -52], [b + s * 0.6, -52 + lj * 0.6, b + s, -52 + lj], [(a + b) / 2 + s, -50 + (li + lj) / 2, a + s, -52 + li], [a + s * 0.4, -52 + li * 0.5, a, -52]], i === 0 ? night : this.cel(0, -52, 0, -18, cloth, night, 0.78), 3); });
        const s1 = sw(1) * 0.5, s2 = sw(2) * 0.5, chalk = "#fdf8ec";
        this.line(c, [[8.4 + s2, -43], [18 + s2, -43]], chalk, 3); this.line(c, [[6.8 + s2, -32], [20 + s2, -32]], chalk, 3.2);
        this.line(c, [[-5.4 + s1, -44], [-5.6 + s1, -36, -0.6 + s1, -31]], chalk, 3); this.line(c, [[-9 + s1, -42], [-9.4 + s1, -35, -13 + s1, -32]], chalk, 3);
        this.shape(c, [[-42, -56], [50, -56], [50, -50], [-42, -50]], pale, 3.2);
      });
      // lower box: the counter is the upper lip, a drawer the lower one
      const lower = () => part(low, () => {
        const j = r.jaw + (this.state === "idle" ? rattle * 0.06 : won ? Math.sin(time * 9) * 0.16 * (still ? 0 : 1) : 0), d = 5 + j * 12;
        this.shape(c, [[-38, 0], [-54, -4], [-54, -54], [-38, -50]], this.cel(-54, 0, -38, 0, deep, dark, 0.3)); planks(this, c, -52, -40, [-36, -20], ink);
        this.shape(c, [[-40, 0], [48, 0], [48, -50], [-40, -50]], wood); this.flat(c, [[-40, 0], [-31, 0], [-31, -50], [-40, -50]], dark);
        this.shape(c, [[-33, -48], [42, -48], [42, -22 + d * 0.6], [-33, -22 + d * 0.6]], "#4a0d16", 3);
        if (this.mode === "ink" && lit > 0.05) { c.globalAlpha = this.alpha * lit * 0.8; this.flat(c, [[-20, -47], [30, -47], [22, -30 + d * 0.4], [-12, -30 + d * 0.4]], "#c24a1a"); c.globalAlpha = this.alpha; }
        for (const [x, l, s] of [[-26, 13, -0.06], [-19, 9, 0.05], [-10, 14, 0.04], [-1, 9, -0.05], [8, 13, 0.03], [17, 10, -0.06], [26, 14, 0.05], [35, 10, -0.05]]) this.at(c, x, -49, s, () => this.shape(c, [[-3, 0], [3, 0], [1.6, l], [-1.6, l]], l > 11 ? "#ffe2a8" : "#e8b878", 2.6));
        // lower teeth and the drawer they grow from
        const y = -30 + d, x = d * 0.3;
        for (const [u, l, s] of [[-22, 11, 0.06], [-13, 8, -0.05], [-4, 11, 0.02], [6, 8, 0.05], [15, 11, -0.04], [25, 8, 0.06], [33, 10, -0.03]]) this.at(c, u + x, y + 2, s, () => this.shape(c, [[-2.8, 0], [2.8, 0], [1.4, -l], [-1.4, -l]], l > 9 ? "#ffe2a8" : "#e8b878", 2.6));
        this.shape(c, [[-33 + x, y], [40 + x * 1.4, y], [43 + x * 1.4, y + 19], [-36 + x, y + 19]], this.cel(-34, 0, 42, 0, dark, "#b06a3a", 0.26), 3.8);
        this.line(c, [[-28 + x, y + 4], [36 + x * 1.4, y + 4]], tint("#b06a3a", 0.35), 1.8);
        for (const u of [-14, 21]) { this.flat(c, [[u + x - 5, y + 6], [u + x + 5, y + 6], [u + x + 5, y + 9], [u + x - 5, y + 9]], "#ffcf4a"); this.line(c, [[u + x - 4, y + 8], [u + x - 4, y + 16, u + x, y + 16], [u + x + 4, y + 16, u + x + 4, y + 8]], INK, 4.4); this.line(c, [[u + x - 4, y + 8], [u + x - 4, y + 15.6, u + x, y + 15.6], [u + x + 4, y + 15.6, u + x + 4, y + 8]], "#ffcf4a", 2); }
        // a mouthful hangs over the lip
        const g = (still ? 0 : Math.sin(time * 2.7) * 3); noodles(this, c, [3 + x, y - 5], [6 + x, y - 9], [10 + x + g, y + 4], [9 + x + g * 1.3, y + (gone ? 24 : 17)], 2, 0.8, 2.8, time * 2);
        // the counter
        this.shape(c, [[-46, -55], [66, -55], [70, -47], [-46, -47]], this.cel(0, -55, 0, -47, pale, "#a8682e", 0.55), 3.8); this.line(c, [[-42, -52.6], [64, -52.6]], "#ffd08a", 1.8);
        if (!gone) for (let i = 0; i < 2; i++) this.at(c, 57 + rattle * 0.3 * (i + 1), -63 - i * 7, 0, () => { c.scale(0.62, 0.62); this.shape(c, [[-18, -7], [-16, 9, -6, 11], [6, 11], [16, 9, 18, -7]], this.cel(-17, 0, 18, 0, "#a9b6dc", "#fdfaf2", 0.36), 5.4); this.line(c, [[-15, 0], [0, 3, 15.6, 0]], "#2f55b4", 3.6); });
      });
      if (gone) { upper(); lower(); } else { lower(); upper(); }
      if (!gone || T <= 0.12) roofed();

      // the lamp nobody lights
      const sway = gone ? 0 : (still ? 0 : Math.sin(time * 2.1) * 0.07) - r.torso * 1 + (atk > 0.19 && atk < 0.5 ? -0.4 * Math.cos((atk - 0.19) * 18) : 0);
      this.at(c, lamp[0], lamp[1], (gone ? lamp[2] : 0) + sway, () => {
        if (!gone) this.line(c, [[0, -8], [0, 6]], INK, 3);
        this.shape(c, [[-10, 8], [-15, 20, -10, 33], [10, 33], [15, 20, 10, 8]], lit > 0.05 ? "#ff9a3d" : this.cel(-13, 0, 13, 0, "#5b5262", "#93899a", 0.4), 3.6);
        if (lit > 0.05 && this.mode === "ink") { c.globalAlpha = this.alpha * (1 - lit); this.flat(c, [[-10, 8], [-15, 20, -10, 33], [10, 33], [15, 20, 10, 8]], "#857b8c"); c.globalAlpha = this.alpha * lit; this.flat(c, [[-6, 10], [-9, 20, -6, 31], [6, 31], [9, 20, 6, 10]], "#ffe98a"); c.globalAlpha = this.alpha; }
        for (const y of [14, 20.5, 27]) this.line(c, [[-11.6, y], [0, y + 2, 11.6, y]], lit > 0.5 ? "#c25a1a" : "#463f50", 1.6);
        this.shape(c, [[-8, 4], [8, 4], [8, 9], [-8, 9]], INK, 2.6); this.shape(c, [[-8, 32], [8, 32], [8, 36], [-8, 36]], INK, 2.6);
        if (gone) { this.line(c, [[-6, 15], [-1, 20], [-5, 25]], INK, 2.2); }
      });

      // front noodle arm with the chopsticks
      if (whole) {
        const s2 = W0(38, -34), len = Math.hypot(r.wx - s2[0], r.wy - s2[1]), g = clamp((len - 50) / 50, 0, 1), ax = Math.cos(r.wa), ay = Math.sin(r.wa), end = [r.wx - ax * 4, r.wy - ay * 4];
        noodles(this, c, s2, [s2[0] + lerp(34, 30, g), s2[1] + lerp(24, 26, g) + wave * 0.5], [end[0] - lerp(6, 34, g), end[1] + lerp(28, 18, g) - wave * 0.4], end, 5, 1.8, 3.1, time * 4 + 2);
        if (!gone) sticks(this, c, r.wx, r.wy, r.wa, Math.max(0.05, r.open + (this.state === "idle" || won ? Math.max(0, Math.sin(time * 5.2)) * -0.2 * (still ? 0 : 1) : 0)));
        this.at(c, r.wx, r.wy, r.wa, () => { noodles(this, c, [-9, 8], [-12, -14], [-2, -16], [-1, 8], 2, 0, 3); noodles(this, c, [2, 8], [0, -13], [9, -14], [9, 7], 2, 0, 3); });
      } else {                                                                                              // all that is left of the arms
        const e = heaped;
        const m = W0(30, -34), slip = (from, ...pts) => pts.map(([x, v]) => [lerp(from[0], x, e), lerp(from[1], v, e * e)]);
        noodles(this, c, ...slip(m, [-96, -27], [-70, -35], [-66, -2], [-34, -6]), 4, 2, 3, 1); noodles(this, c, ...slip(m, [18, -13], [34, -25], [44, -2], [62, -5]), 3, 2, 3, 2); noodles(this, c, ...slip(s1, [-128, -5], [-140, -15], [-156, -2], [-174, -4]), 3, 2, 3, 4);
        carry();
        for (const [x, s, k] of [[-72, 0.3, 0.8], [-122, -2.8, 0.72]]) bowl(this, c, lerp(s1[0] + 90, x, e), lerp(-96, s < 0 ? -12 : -14, e * e) - Math.sin(e * Math.PI) * 30, s * e, k, false);
      }

      if (this.mode === "ink" && !still) {
        if (atk > 0.215 && atk < 0.6) {
          const e = (atk - 0.215) / 0.385;
          if (e < 0.4) for (const [x, y, q] of [[170, -78, 1], [182, -122, 0.8]]) this.at(c, x, y, 0.3, () => { const R = (20 + e * 50) * q, pts = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, l = i % 2 ? R * 0.42 : R * (i % 4 ? 0.8 : 1.15); pts.push([Math.cos(a) * l, Math.sin(a) * l]); } fade(this, c, 1.5 - e * 3.4, () => { this.flat(c, pts, "#ff9a3d"); this.flat(c, pts.map(([a, b]) => [a * 0.6, b * 0.6]), "#fffbe0"); }); });
          // broth
          fade(this, c, (1 - e) * 1.5, () => { for (let i = 0; i < 14; i++) { const a = -3 + i * 0.22, v = 40 + (i * 29) % 36; drop(this, c, 184 + Math.cos(a) * v * (0.3 + e), -136 + Math.sin(a) * v * (0.3 + e) + e * e * 120, a + e * 1.2, 3.6 * (1 - e * 0.4), i % 3 ? "#ffcf7a" : "#c9762e"); } });
        }
        if (gone && T > 0.36) { const e = clamp((T - 0.36) / 0.42, 0, 1); fade(this, c, (1 - e) * 1.4, () => { for (const [k, dy, col] of [[1, 0, "#cbb795"], [0.72, -3, "#fff1d6"]]) for (const [x, q, v] of [[-168, 9, -34], [-154, 13, -28], [-138, 9, -18], [-70, 9, -8], [-56, 12, 4], [-42, 8, 12], [30, 9, 16], [44, 13, 28], [58, 9, 36]]) dot(this, c, x + v * easeOut(e), -7 - 12 * e + dy, q * (0.7 + e * 0.5) * k, col); }); }
      }
      c.restore();
    },
    weapon(c, x, y, a) { sticks(this, c, x, y, a, 0.16); },
  });
}
